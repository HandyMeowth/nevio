import { cronRequestAllowed } from "@/features/account/access";
import { digestEmail, digestHtml, weeklyDigest, weeklyDigestSends } from "@/features/news/digest";
import { todayIso } from "@/features/taxes/calendar";
import { weekdayIndex } from "@/features/taxes/rules/dates";
import { listNewsletterSegments, newsletterConfigured, sendNewsletterIssue } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";

const privateHeaders = { "Cache-Control": "no-store" };

/**
 * The weekly newsletter, on Tuesday morning in Madrid: one issue per remembered segment, in that
 * segment's language, with the community block when the segment has a region. A week with nothing
 * new and no deadline inside 21 days is not sent. The two language-wide segments are not used.
 * Resend adds the unsubscribe link.
 */
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: privateHeaders });
  }
  const today = todayIso(new Date(), "Europe/Madrid");
  const digest = weeklyDigest(today);
  if (!newsletterConfigured() || weekdayIndex(today) !== 2 || !weeklyDigestSends(digest)) {
    return Response.json({ sent: 0, skipped: true }, { headers: privateHeaders });
  }
  const listed = await listNewsletterSegments();
  if (!listed.ok) {
    return Response.json({ error: "segments" }, { status: 500, headers: privateHeaders });
  }
  const results: Record<string, string | null> = {};
  for (const segment of listed.segments) {
    const issue = digestEmail(digest, segment.locale, segment.region);
    const html = digestHtml(digest, segment.locale, segment.region);
    results[segment.key] = await sendNewsletterIssue(segment.segmentId, issue.subject, html);
  }
  console.info(JSON.stringify({ week: digest.issueDay, sent: Object.values(results).filter(Boolean).length }));
  return Response.json({ week: digest.issueDay, results }, { headers: privateHeaders });
}
