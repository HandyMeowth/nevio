import { deadlinesForYear } from "@/features/taxes/calendar";
import { filingCalendarIcs } from "@/features/taxes/ics";
import { requestLocale } from "@/lib/i18n/request";
import { siteUrl } from "@/lib/site";

/** The 2026 filing dates as a public calendar file. No account, nothing personal in it. */
export async function GET() {
  const locale = await requestLocale();
  const stamp = `${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const body = filingCalendarIcs(deadlinesForYear(2026), locale, stamp, siteUrl);
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="nevio-plazos-2026.ics"',
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
