import { cronRequestAllowed } from "@/features/account/access";
import { digestEmail, monthlyDigest, unsubscribeMarker } from "@/features/news/digest";
import { todayIso } from "@/features/taxes/calendar";
import { emailHtml } from "@/lib/email/layout";
import { newsletterConfigured, newsletterSegment, sendNewsletterIssue } from "@/lib/email/newsletter";
import { readCronSecret } from "@/lib/env/parse";
import type { UiLocale } from "@/lib/i18n/locale";

const privateHeaders = { "Cache-Control": "no-store" };

/**
 * The monthly newsletter, on the first of the month: one issue per language segment, from the
 * change log, the guides and the next filing windows. Resend adds the unsubscribe link.
 */
export async function GET(request: Request) {
  const cronSecret = readCronSecret(process.env) ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!cronRequestAllowed({ authorization: request.headers.get("authorization"), cronSecret, serviceRoleKey })) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: privateHeaders });
  }
  const today = todayIso(new Date(), "Europe/Madrid");
  if (!newsletterConfigured() || !today.endsWith("-01")) {
    return Response.json({ sent: 0, skipped: true }, { headers: privateHeaders });
  }
  const digest = monthlyDigest(today);
  const results: Record<string, string | null> = {};
  for (const locale of ["es", "en"] as const satisfies readonly UiLocale[]) {
    const segment = newsletterSegment(locale);
    if (!segment) {
      continue;
    }
    const issue = digestEmail(digest, locale);
    const label = locale === "es" ? "Darme de baja" : "Unsubscribe";
    const html = emailHtml(issue.text).replace(unsubscribeMarker, `<a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#6A3FF2;font-weight:600">${label}</a>`);
    results[locale] = await sendNewsletterIssue(segment, issue.subject, html);
  }
  console.info(JSON.stringify({ month: digest.month, sent: Object.values(results).filter(Boolean).length }));
  return Response.json({ month: digest.month, results }, { headers: privateHeaders });
}
