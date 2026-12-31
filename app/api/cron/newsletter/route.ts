import { cronRequestAllowed } from "@/features/account/access";
import { digestEmail, digestHtml, readSpainNews, regionContactProperties, weeklyDigest, weeklyDigestSends } from "@/features/news/digest";
import { saveNewsletterIssue } from "@/features/news/issues";
import { listNewsletterSubscribers } from "@/features/news/subscribers";
import { todayIso } from "@/features/taxes/calendar";
import { weekdayIndex } from "@/features/taxes/rules/dates";
import { ensureNewsletterRegionProperties, newsletterConfigured, newsletterSegment, sendNewsletterIssue, updateNewsletterContactProperties } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";
import type { UiLocale } from "@/lib/i18n/locale";

const privateHeaders = { "Cache-Control": "no-store" };

/** Resend allows this route to run long enough to update every contact, four calls a second, then send. */
export const maxDuration = 300;

/**
 * The monthly newsletter, on the first Tuesday morning in Madrid. The cron stays weekly;
 * this route sends only when the day is a Tuesday and the day of the month is 7 or less.
 * Each subscriber's contact properties receive that issue's community credit, or empty strings
 * when they gave no region. One issue then goes to each language segment. The money tip is on
 * every issue, so the first Tuesday still sends when the month has nothing new and no deadline
 * inside 21 days. Magnet headlines are read just before the email is built; a timeout, an error
 * or an empty list leaves that block out and the issue still goes. Resend adds the unsubscribe link.
 */
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: privateHeaders });
  }
  const today = todayIso(new Date(), "Europe/Madrid");
  const digest = weeklyDigest(today);
  const dayOfMonth = Number(today.slice(8, 10));
  if (!newsletterConfigured() || weekdayIndex(today) !== 2 || dayOfMonth > 7 || !weeklyDigestSends(digest)) {
    return Response.json({ sent: 0, skipped: true }, { headers: privateHeaders });
  }
  const subscribers = await listNewsletterSubscribers();
  if (!subscribers.ok) {
    return Response.json({ error: "subscribers" }, { status: 500, headers: privateHeaders });
  }
  const ready = await ensureNewsletterRegionProperties();
  if (!ready) {
    return Response.json({ error: "properties" }, { status: 500, headers: privateHeaders });
  }
  for (const row of subscribers.rows) {
    await updateNewsletterContactProperties(row.email, regionContactProperties(row.region, row.locale, digest.issueDay));
  }
  const issued = { ...digest, news: await readSpainNews() };
  const results: Partial<Record<UiLocale, string | null>> = {};
  for (const locale of ["es", "en"] as const) {
    const segment = newsletterSegment(locale);
    if (!segment) {
      results[locale] = null;
      continue;
    }
    const issue = digestEmail(issued, locale);
    results[locale] = await sendNewsletterIssue(segment, issue.subject, digestHtml(issued, locale));
  }
  // The public archive shows what went out, headlines included.
  const archived = Object.values(results).some(Boolean) ? await saveNewsletterIssue(digest.issueDay, issued.news) : false;
  console.info(JSON.stringify({ week: digest.issueDay, sent: Object.values(results).filter(Boolean).length, archived }));
  return Response.json({ week: digest.issueDay, results }, { headers: privateHeaders });
}
