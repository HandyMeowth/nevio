import { z } from "zod";
import { cronRequestAllowed } from "@/features/account/access";
import { ruleAlertsDue } from "@/features/reminders/rule-alerts";
import { todayIso } from "@/features/taxes/calendar";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { readCronSecret } from "@/lib/env/parse";
import { formatDate } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { ruleAlertsText } from "@/lib/i18n/reminders";
import { siteUrl } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const privateHeaders = { "Cache-Control": "no-store" };
const pageSize = 200;
const maxPages = 10;

const profileSchema = z.object({
  id: z.string().uuid(),
  preferred_language: z.string(),
  filing_reminders_at: z.string(),
});

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

function counters(due: number, sent: number, failed: number, status = 200) {
  const body = { due, sent, failed };
  console.info(JSON.stringify(body));
  return Response.json(body, { status, headers: privateHeaders });
}

/**
 * Books every change, then sends one email for all of them. Booking first means a change is
 * never announced twice; if the mail fails the bookings are removed, so the next run can retry.
 */
async function alert(admin: AdminClient, profile: z.infer<typeof profileSchema>, today: string): Promise<"sent" | "skipped" | "failed"> {
  const seen = await admin.from("rule_alerts_sent").select("change_id").eq("user_id", profile.id);
  if (seen.error) {
    return "failed";
  }
  const due = ruleAlertsDue({
    today,
    alertsOnSince: profile.filing_reminders_at,
    alreadySent: seen.data.map((row) => row.change_id),
  });
  if (due.length === 0) {
    return "skipped";
  }
  const booked = await admin.from("rule_alerts_sent").insert(due.map((change) => ({ user_id: profile.id, change_id: change.id })));
  if (booked.error) {
    // 23505: another run booked the same change first.
    return booked.error.code === "23505" ? "skipped" : "failed";
  }
  const user = await admin.auth.admin.getUserById(profile.id);
  const email = user.data.user?.email;
  const language = uiLocale(profile.preferred_language);
  const t = ruleAlertsText[language];
  const accepted =
    !user.error && email
      ? await sendEmail({
          to: email,
          subject: t.subject(due.length),
          text: t.body({
            changes: due.map((change) => ({
              date: formatDate(change.date, language),
              title: change.title[language],
              effect: change.effect[language],
            })),
            calendarUrl: `${siteUrl}/calendar`,
          }),
          action: { label: t.action, url: `${siteUrl}/reglas` },
        })
      : false;
  if (!accepted) {
    await admin
      .from("rule_alerts_sent")
      .delete()
      .eq("user_id", profile.id)
      .in("change_id", due.map((change) => change.id));
    return "failed";
  }
  return "sent";
}

// Runs once a week. Tells the users who turned the emails on what changed in the rules.
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: privateHeaders });
  }
  if (!emailConfigured()) {
    return counters(0, 0, 0);
  }

  const admin = createSupabaseAdminClient();
  const today = todayIso(new Date(), "Europe/Madrid");
  let due = 0;
  let sent = 0;
  let failed = 0;

  for (let page = 0; page < maxPages; page += 1) {
    const rows = await admin
      .from("profiles")
      .select("id, preferred_language, filing_reminders_at")
      .not("filing_reminders_at", "is", null)
      .order("id")
      .range(page * pageSize, page * pageSize + pageSize - 1);
    if (rows.error) {
      return counters(due, sent, failed + 1, 500);
    }
    for (const row of rows.data) {
      const profile = profileSchema.safeParse(row);
      if (!profile.success) {
        failed += 1;
        continue;
      }
      const outcome = await alert(admin, profile.data, today);
      if (outcome === "sent") {
        due += 1;
        sent += 1;
      } else if (outcome === "failed") {
        due += 1;
        failed += 1;
      }
    }
    if (rows.data.length < pageSize) {
      break;
    }
  }
  return counters(due, sent, failed);
}
