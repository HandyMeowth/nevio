import { cronRequestAllowed } from "@/features/account/access";
import { digestEmail, digestHtml, weeklyDigest, weeklyDigestSends } from "@/features/news/digest";
import { todayIso } from "@/features/taxes/calendar";
import { weekdayIndex } from "@/features/taxes/rules/dates";
import { newsletterConfigured, newsletterSegment, sendNewsletterIssue } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";
import type { UiLocale } from "@/lib/i18n/locale";

const privateHeaders = { "Cache-Control": "no-store" };

/**
 * The weekly newsletter, on Tuesday morning in Madrid: one issue per language segment, from the
 * change log, the guides and the next filing windows. A week with nothing new and no deadline
 * inside 21 days is not sent. Resend adds the unsubscribe link.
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
  const results: Record<string, string | null> = {};
  for (const locale of ["es", "en"] as const satisfies readonly UiLocale[]) {
    const segment = newsletterSegment(locale);
    if (!segment) {
      continue;
    }
    const issue = digestEmail(digest, locale);
    const html = digestHtml(digest, locale);
    results[locale] = await sendNewsletterIssue(segment, issue.subject, html);
  }
  console.info(JSON.stringify({ week: digest.issueDay, sent: Object.values(results).filter(Boolean).length }));
  return Response.json({ week: digest.issueDay, results }, { headers: privateHeaders });
}
