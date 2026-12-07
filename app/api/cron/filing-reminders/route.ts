import { z } from "zod";
import { cronRequestAllowed } from "@/features/account/access";
import { remindersDueOn, type DueReminder } from "@/features/reminders/reminders";
import { readFilingModels } from "@/features/reminders/services/relevance";
import { filingModels } from "@/features/taxes/rules/es/filing-deadlines";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { readCronSecret } from "@/lib/env/parse";
import { formatDate } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { modelsLabel, remindersText } from "@/lib/i18n/reminders";
import { siteUrl } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const privateHeaders = { "Cache-Control": "no-store" };
const pageSize = 200;
const maxPages = 10;

const profileSchema = z.object({ id: z.string().uuid(), preferred_language: z.string() });

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

function counters(due: number, sent: number, failed: number, status = 200) {
  const body = { due, sent, failed };
  console.info(JSON.stringify(body));
  return Response.json(body, { status, headers: privateHeaders });
}

/**
 * Books the reminder, then sends it. Booking first means a reminder is never sent twice;
 * if the mail fails the booking is removed, so the next run of the day can try again.
 */
async function remind(admin: AdminClient, profile: z.infer<typeof profileSchema>, reminder: DueReminder): Promise<"sent" | "skipped" | "failed"> {
  const key = { user_id: profile.id, due_on: reminder.dueOn, days_before: reminder.daysBefore };
  const booked = await admin.from("filing_reminders_sent").insert(key);
  if (booked.error) {
    // 23505: this reminder already went out.
    return booked.error.code === "23505" ? "skipped" : "failed";
  }
  const user = await admin.auth.admin.getUserById(profile.id);
  const email = user.data.user?.email;
  const language = uiLocale(profile.preferred_language);
  const t = remindersText[language];
  const models = modelsLabel(reminder.models, language);
  const accepted =
    !user.error && email
      ? await sendEmail({
          to: email,
          subject: t.subject(reminder.daysBefore, reminder.quarter, reminder.fiscalYear, reminder.models.join(", ")),
          text: t.body({
            models,
            quarter: reminder.quarter,
            year: reminder.fiscalYear,
            dueOn: formatDate(reminder.dueOn, language),
            days: reminder.daysBefore,
            calendarUrl: `${siteUrl}/calendar`,
          }),
          action: { label: t.action, url: `${siteUrl}/taxes` },
        })
      : false;
  if (!accepted) {
    await admin.from("filing_reminders_sent").delete().match(key);
    return "failed";
  }
  return "sent";
}

// Runs once a day. Sends the filing reminders due today to the users who turned them on.
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ ok: false }, { status: 401, headers: privateHeaders });
  }

  // The filing calendar is Spain's: the day is counted in Madrid.
  const today = todayIso(new Date(), "Europe/Madrid");
  // Any return due today, for anyone. Each person then gets only the returns they file.
  const due = remindersDueOn(today, upcomingDeadlines(today, filingModels));
  if (due.length === 0 || !emailConfigured()) {
    return counters(due.length, 0, 0);
  }

  let admin;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    return Response.json({ ok: false }, { status: 401, headers: privateHeaders });
  }

  let sent = 0;
  let failed = 0;
  for (let page = 0; page < maxPages; page += 1) {
    const found = await admin
      .from("profiles")
      .select("id, preferred_language")
      .not("filing_reminders_at", "is", null)
      .is("deletion_requested_at", null)
      .order("id", { ascending: true })
      .range(page * pageSize, (page + 1) * pageSize - 1);
    const rows = z.array(profileSchema).safeParse(found.data ?? []);
    if (found.error || !rows.success) {
      return counters(due.length, sent, failed, 500);
    }
    for (const profile of rows.data) {
      const models = await readFilingModels(admin, profile.id, Number(today.slice(0, 4)));
      const own = remindersDueOn(today, upcomingDeadlines(today, models));
      for (const reminder of own) {
        try {
          const outcome = await remind(admin, profile, reminder);
          sent += outcome === "sent" ? 1 : 0;
          failed += outcome === "failed" ? 1 : 0;
        } catch {
          failed += 1;
        }
      }
    }
    if (rows.data.length < pageSize) {
      break;
    }
  }
  return counters(due.length, sent, failed);
}
