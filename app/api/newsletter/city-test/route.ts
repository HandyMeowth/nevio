import { cityIssueTestEmail } from "@/features/city/email";
import { isCityIssueDay } from "@/features/city/issue";
import { readCityIssue } from "@/features/city/issues";
import { cityApproveQuery, readCityPreviewToken } from "@/features/city/token";
import { isNewsletterCity } from "@/features/news/token";
import { readCronSecret } from "@/lib/env/parse";
import { legalOwner } from "@/lib/legal/owner";
import { siteUrl } from "@/lib/site";

const headers = { "Cache-Control": "no-store" };

function previewPath(city: string, issue: string, token: string, test: string): string {
  const params = new URLSearchParams({ token, test });
  return `/newsletter/${city}/${issue}?${params.toString()}`;
}

/** Sends the draft issue only to the legal owner. Any other address is ignored. */
export async function POST(request: Request) {
  const form = await request.formData();
  const city = String(form.get("city") ?? "");
  const issueDay = String(form.get("issue") ?? "");
  const token = String(form.get("token") ?? "");
  const secret = readCronSecret(process.env) ?? "";
  if (!isNewsletterCity(city) || !isCityIssueDay(issueDay) || !readCityPreviewToken(secret, city, issueDay, token)) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers });
  }
  const issue = readCityIssue(city, issueDay);
  if (!issue) {
    return Response.json({ error: "missing" }, { status: 404, headers });
  }
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return Response.redirect(new URL(previewPath(city, issueDay, token, "failed"), request.url), 303);
  }
  const approve = `${siteUrl}/api/newsletter/city-approve?${cityApproveQuery(secret, city, issueDay, new Date()).toString()}`;
  const email = cityIssueTestEmail(issue, approve);
  const to = legalOwner.email;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.NEWSLETTER_EMAIL_FROM || process.env.INVOICE_EMAIL_FROM || `NEVIO <${legalOwner.email}>`,
      to: [to],
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  return Response.redirect(new URL(previewPath(city, issueDay, token, response.ok ? "sent" : "failed"), request.url), 303);
}
