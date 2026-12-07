import { legalOwner } from "@/lib/legal/owner";
import type { UiLocale } from "@/lib/i18n/locale";

/**
 * The newsletter lives in Resend: one segment per language, set on the server as
 * RESEND_NEWSLETTER_SEGMENT_ES and RESEND_NEWSLETTER_SEGMENT_EN. Without them nothing is stored or sent.
 * Resend keeps the unsubscribe state and adds the unsubscribe link to every issue.
 */
export function newsletterSegment(locale: UiLocale): string | null {
  const value = (locale === "en" ? process.env.RESEND_NEWSLETTER_SEGMENT_EN : process.env.RESEND_NEWSLETTER_SEGMENT_ES)?.trim();
  return value ? value : null;
}

export function newsletterConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && newsletterSegment("es"));
}

/** Adds a confirmed address to the segment of its language. True when Resend took it. */
export async function addNewsletterContact(email: string, locale: UiLocale): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const segment = newsletterSegment(locale) ?? newsletterSegment("es");
  if (!key || !segment) {
    return false;
  }
  try {
    const response = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, unsubscribed: false, segments: [{ id: segment }] }),
      signal: AbortSignal.timeout(15_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Sends one issue to a segment, now. Returns the broadcast id, or null when Resend refused it. */
export async function sendNewsletterIssue(segment: string, subject: string, html: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return null;
  }
  const from = process.env.NEWSLETTER_EMAIL_FROM || process.env.INVOICE_EMAIL_FROM || `NEVIO <${legalOwner.email}>`;
  try {
    const response = await fetch("https://api.resend.com/broadcasts", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ segment_id: segment, from, subject, html, send: true }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      return null;
    }
    const body = (await response.json()) as { id?: unknown };
    return typeof body.id === "string" ? body.id : null;
  } catch {
    return null;
  }
}
