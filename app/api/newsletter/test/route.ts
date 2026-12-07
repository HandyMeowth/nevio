import { digestEmail, digestHtml, monthlyDigest } from "@/features/news/digest";
import { todayIso } from "@/features/taxes/calendar";
import { getSessionContext } from "@/lib/auth/session";
import { legalOwner } from "@/lib/legal/owner";
import type { UiLocale } from "@/lib/i18n/locale";

const headers = { "Cache-Control": "no-store" };

/** The first day of next month: the next issue the cron will send. */
function nextIssueDay(today: string): string {
  const [year, month] = today.split("-").map(Number);
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  return `${next.y}-${String(next.m).padStart(2, "0")}-01`;
}

/**
 * A test copy of the next monthly issue, sent only to the signed-in person's own address, so the
 * layout can be checked in a real inbox before the first of the month. Nothing goes to the list.
 */
export async function GET(request: Request) {
  const context = await getSessionContext();
  const to = context?.user.email;
  if (!to) {
    return Response.json({ error: "sign in first" }, { status: 401, headers });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return Response.json({ error: "email not configured" }, { status: 503, headers });
  }
  const locale: UiLocale = new URL(request.url).searchParams.get("lang") === "en" ? "en" : "es";
  const digest = monthlyDigest(nextIssueDay(todayIso(new Date(), "Europe/Madrid")));
  const issue = digestEmail(digest, locale);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.NEWSLETTER_EMAIL_FROM || process.env.INVOICE_EMAIL_FROM || `NEVIO <${legalOwner.email}>`,
      to: [to],
      subject: `[Prueba] ${issue.subject}`,
      html: digestHtml(digest, locale),
      text: issue.text,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  return Response.json({ sent: response.ok, month: digest.month }, { status: response.ok ? 200 : 502, headers });
}
