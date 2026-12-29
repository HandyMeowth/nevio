import { z } from "zod";
import { cronRequestAllowed } from "@/features/account/access";
import { gestorPartner } from "@/features/gestor/partner";
import { productVideos } from "@/features/marketing/videos";
import { remindersDueOn, type DueReminder } from "@/features/reminders/reminders";
import { rentaRemindersDueOn, type RentaReminder } from "@/features/reminders/renta-campaign";
import { readFilingModels } from "@/features/reminders/services/relevance";
import { filingModels } from "@/features/taxes/rules/es/filing-deadlines";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { readCronSecret } from "@/lib/env/parse";
import { formatDate } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { modelsLabel, remindersText, rentaReminderText } from "@/lib/i18n/reminders";
import { siteUrl } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { pushToUser, readVapid } from "@/features/push/services/subscriptions";

const pushText = {
  es: {
    title: (models: string, days: number) => (days === 0 ? `Hoy acaba el plazo: ${models}` : `Plazo de ${models} en ${days} días`),
    body: (quarter: number, dueOn: string) => `${quarter}T. Último día: ${dueOn}. Tus cifras están en NEVIO.`,
  },
  en: {
    title: (models: string, days: number) => (days === 0 ? `Deadline today: ${models}` : `${models} due in ${days} days`),
    body: (quarter: number, dueOn: string) => `Q${quarter}. Last day: ${dueOn}. Your figures are in NEVIO.`,
  },
} as const;

const privateHeaders = { "Cache-Control": "no-store" };
const pageSize = 200;
const maxPages = 10;

const profileSchema = z.object({ id: z.string().uuid(), preferred_language: z.string(), filing_reminders_at: z.string().nullable() });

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
  const language = uiLocale(profile.preferred_language);
  const t = remindersText[language];
  const models = modelsLabel(reminder.models, language);
  // The alert on the person's devices, when they turned it on. No amount, like the email.
  const pushed = await pushToUser(admin, profile.id, {
    title: pushText[language].title(reminder.models.join(", "), reminder.daysBefore),
    body: pushText[language].body(reminder.quarter, formatDate(reminder.dueOn, language)),
    url: "/taxes",
    tag: `deadline-${reminder.dueOn}`,
  }).catch(() => 0);
  const user = profile.filing_reminders_at && emailConfigured() ? await admin.auth.admin.getUserById(profile.id) : null;
  const email = user?.data.user?.email;
  const emailed =
    user && !user.error && email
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
            partner: gestorPartner.name,
            partnerPercent: gestorPartner.discountPercent,
            waysUrl: `${siteUrl}${productVideos[language].ways.src}`,
          }),
          action: { label: t.action, url: `${siteUrl}/taxes` },
        })
      : false;
  const accepted = emailed || pushed > 0;
  if (!accepted) {
    await admin.from("filing_reminders_sent").delete().match(key);
    return "failed";
  }
  return "sent";
}

/** The Renta campaign reminder, booked and sent the same way. Everyone files a Renta, so no model filter. */
async function remindRenta(admin: AdminClient, profile: z.infer<typeof profileSchema>, reminder: RentaReminder): Promise<"sent" | "skipped" | "failed"> {
  const key = { user_id: profile.id, due_on: reminder.dueOn, days_before: reminder.daysBefore };
  const booked = await admin.from("filing_reminders_sent").insert(key);
  if (booked.error) {
    return booked.error.code === "23505" ? "skipped" : "failed";
  }
  const language = uiLocale(profile.preferred_language);
  const t = rentaReminderText[language];
  const endsOn = formatDate(reminder.endsOn, language);
  const pushed = await pushToUser(admin, profile.id, {
    title: t.pushTitle(reminder.kind, reminder.fiscalYear),
    body: t.pushBody(reminder.kind, endsOn),
    url: "/taxes#renta",
    tag: `renta-${reminder.fiscalYear}-${reminder.kind}`,
  }).catch(() => 0);
  const user = profile.filing_reminders_at && emailConfigured() ? await admin.auth.admin.getUserById(profile.id) : null;
  const email = user?.data.user?.email;
  const emailed =
    user && !user.error && email
      ? await sendEmail({
          to: email,
          subject: t.subject(reminder.kind, reminder.fiscalYear),
          text: t.body({ kind: reminder.kind, year: reminder.fiscalYear, endsOn, calendarUrl: `${siteUrl}/calendar` }),
          action: { label: t.action, url: `${siteUrl}/taxes#renta` },
        })
      : false;
  if (!emailed && pushed <= 0) {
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
  // The Renta campaign, on its official dates only.
  const renta = rentaRemindersDueOn(today);
  if ((due.length === 0 && renta.length === 0) || (!emailConfigured() && !readVapid())) {
    return counters(due.length + renta.length, 0, 0);
  }

  let admin;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    return Response.json({ ok: false }, { status: 401, headers: privateHeaders });
  }

  // People who turned on the alerts on a device get them even without the email reminders.
  const pushUsers = readVapid()
    ? Array.from(new Set(z.array(z.object({ user_id: z.string().uuid() })).catch([]).parse((await admin.from("push_subscriptions").select("user_id").limit(5000)).data ?? []).map((row) => row.user_id)))
    : [];
  const who = pushUsers.length > 0 ? `filing_reminders_at.not.is.null,id.in.(${pushUsers.join(",")})` : "filing_reminders_at.not.is.null";

  let sent = 0;
  let failed = 0;
  for (let page = 0; page < maxPages; page += 1) {
    const found = await admin
      .from("profiles")
      .select("id, preferred_language, filing_reminders_at")
      .or(who)
      .is("deletion_requested_at", null)
      .order("id", { ascending: true })
      .range(page * pageSize, (page + 1) * pageSize - 1);
    const rows = z.array(profileSchema).safeParse(found.data ?? []);
    if (found.error || !rows.success) {
      return counters(due.length + renta.length, sent, failed, 500);
    }
    for (const profile of rows.data) {
      for (const reminder of renta) {
        try {
          const outcome = await remindRenta(admin, profile, reminder);
          sent += outcome === "sent" ? 1 : 0;
          failed += outcome === "failed" ? 1 : 0;
        } catch {
          failed += 1;
        }
      }
      if (due.length === 0) {
        continue;
      }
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
  return counters(due.length + renta.length, sent, failed);
}
