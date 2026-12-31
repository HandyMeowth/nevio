import { cronRequestAllowed } from "@/features/account/access";
import { cityIssueEmail } from "@/features/city/email";
import { readCityIssue } from "@/features/city/issues";
import { cityIssueCanSend } from "@/features/city/send";
import { markCityIssueSent, readCityIssueRow } from "@/features/city/store";
import { newsletterCities } from "@/features/news/token";
import { todayIso } from "@/features/taxes/calendar";
import { weekdayIndex } from "@/features/taxes/rules/dates";
import { sendCityIssue } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";

const privateHeaders = { "Cache-Control": "no-store" };

export const maxDuration = 60;

/**
 * Thursday morning in Madrid: send each city's issue of the day when it exists, is approved,
 * and has not already gone out. Anything else is left untouched and written to the log.
 */
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: privateHeaders });
  }
  const today = todayIso(new Date(), "Europe/Madrid");
  if (weekdayIndex(today) !== 4) {
    console.info(JSON.stringify({ day: today, skipped: true, reason: "not-thursday" }));
    return Response.json({ day: today, sent: 0, skipped: true }, { headers: privateHeaders });
  }
  const results: Record<string, string> = {};
  for (const city of newsletterCities) {
    const issue = readCityIssue(city, today);
    const row = await readCityIssueRow(city, today);
    if (!issue) {
      results[city] = "missing";
      console.info(JSON.stringify({ day: today, city, skipped: true, reason: "missing" }));
      continue;
    }
    if (!cityIssueCanSend(row)) {
      const reason = row?.sentAt ? "sent" : "unapproved";
      results[city] = reason;
      console.info(JSON.stringify({ day: today, city, skipped: true, reason }));
      continue;
    }
    const email = cityIssueEmail(issue);
    const broadcastId = await sendCityIssue(city, email.subject, email.html);
    if (!broadcastId) {
      results[city] = "failed";
      console.info(JSON.stringify({ day: today, city, skipped: true, reason: "failed" }));
      continue;
    }
    const marked = await markCityIssueSent(city, today, broadcastId);
    results[city] = marked ? "sent" : "sent-unmarked";
    console.info(JSON.stringify({ day: today, city, sent: true, marked }));
  }
  return Response.json({ day: today, results }, { headers: privateHeaders });
}
