import { legalOwner } from "@/lib/legal/owner";
import type { NewsletterCity } from "@/features/news/token";
import type { UiLocale } from "@/lib/i18n/locale";
import { siteUrl } from "@/lib/site";

/**
 * The newsletter lives in Resend, one segment per language (`RESEND_NEWSLETTER_SEGMENT_ES` and `_EN`).
 * RESEND_NEWSLETTER_SEGMENT_ES marks the newsletter as open: without it the form stays closed.
 * City editions share `RESEND_NEWSLETTER_SEGMENT_CITIES` and pick a topic (`RESEND_NEWSLETTER_TOPIC_BARCELONA` or `_MADRID`).
 * A regional block is not another segment. It is three contact properties filled before each send.
 * Resend keeps the unsubscribe state and adds the unsubscribe link to every issue.
 */
export function newsletterSegment(locale: UiLocale): string | null {
  const value = (locale === "en" ? process.env.RESEND_NEWSLETTER_SEGMENT_EN : process.env.RESEND_NEWSLETTER_SEGMENT_ES)?.trim();
  return value ? value : null;
}

export function cityList(city: NewsletterCity): { segment: string; topic: string } | null {
  const segment = process.env.RESEND_NEWSLETTER_SEGMENT_CITIES?.trim();
  const topic = (city === "madrid" ? process.env.RESEND_NEWSLETTER_TOPIC_MADRID : process.env.RESEND_NEWSLETTER_TOPIC_BARCELONA)?.trim();
  if (!segment || !topic) {
    return null;
  }
  return { segment, topic };
}

export function newsletterConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && newsletterSegment("es"));
}

/** Four calls a second, under Resend's five. The gap is from one call's start to the next. */
const resendGapMs = 250;
let resendNextAt = 0;

async function paceResend(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, resendNextAt - now);
  resendNextAt = Math.max(resendNextAt, now) + resendGapMs;
  if (wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}

/** Endpoint and HTTP status only. The address is never written. */
function logResendFailure(endpoint: string, status: number): void {
  console.error(JSON.stringify({ endpoint, status }));
}

/** Adds a confirmed address, then puts it on the given segment, or on the language segment. A 409 on that segment is success. */
export async function addNewsletterContact(email: string, locale: UiLocale, segmentId?: string | null): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  const segment = (segmentId === undefined ? newsletterSegment(locale) ?? newsletterSegment("es") : segmentId?.trim() || null);
  if (!key || !segment) {
    return false;
  }
  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  try {
    const created = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify({ email, unsubscribed: false }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!created.ok) {
      logResendFailure("POST /contacts", created.status);
      const existing = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(15_000),
      });
      if (!existing.ok) {
        logResendFailure("GET /contacts/{email}", existing.status);
        return false;
      }
    }
    const placed = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segment)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (placed.ok || placed.status === 409) {
      return true;
    }
    logResendFailure("POST /contacts/{email}/segments/{segment_id}", placed.status);
    return false;
  } catch {
    return false;
  }
}

/** Opts a contact into one Resend topic. */
export async function subscribeContactToTopic(email: string, topicId: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  const topic = topicId.trim();
  if (!key || !topic) {
    return false;
  }
  try {
    await paceResend();
    const response = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/topics`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify([{ id: topic, subscription: "opt_in" }]),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      logResendFailure("PATCH /contacts/{email}/topics", response.status);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** Sends one city issue to the shared cities segment, scoped to that city's topic. */
export async function sendCityIssue(city: NewsletterCity, subject: string, html: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY?.trim();
  const list = cityList(city);
  if (!key || !list) {
    return null;
  }
  const from = process.env.NEWSLETTER_EMAIL_FROM || process.env.INVOICE_EMAIL_FROM || `NEVIO <${legalOwner.email}>`;
  try {
    await paceResend();
    const response = await fetch("https://api.resend.com/broadcasts", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ segment_id: list.segment, topic_id: list.topic, from, subject, html, send: true }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      logResendFailure("POST /broadcasts", response.status);
      return null;
    }
    const body = (await response.json()) as { id?: unknown };
    return typeof body.id === "string" ? body.id : null;
  } catch {
    return null;
  }
}

/** Sends one issue to a language segment, now. Returns the broadcast id, or null when Resend refused it. */
export async function sendNewsletterIssue(segment: string, subject: string, html: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return null;
  }
  const from = process.env.NEWSLETTER_EMAIL_FROM || process.env.INVOICE_EMAIL_FROM || `NEVIO <${legalOwner.email}>`;
  try {
    await paceResend();
    const response = await fetch("https://api.resend.com/broadcasts", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ segment_id: segment, from, subject, html, send: true }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      logResendFailure("POST /broadcasts", response.status);
      return null;
    }
    const body = (await response.json()) as { id?: unknown };
    return typeof body.id === "string" ? body.id : null;
  } catch {
    return null;
  }
}

/** The calculators page, used when a contact has no `region_url` of its own. */
export const newsletterCalculatorsUrl = `${siteUrl}/calculadoras`;

const regionPropertyDefinitions = [
  { key: "region_title", fallback_value: "" },
  { key: "region_text", fallback_value: "" },
  { key: "region_url", fallback_value: newsletterCalculatorsUrl },
] as const;

type ContactPropertyRow = { id?: unknown; key?: unknown };

/** Creates `region_title`, `region_text` and `region_url` once. A 409 means the property is already there. */
export async function ensureNewsletterRegionProperties(): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return false;
  }
  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const known = new Set<string>();
  try {
    let after: string | null = null;
    for (;;) {
      await paceResend();
      const url = new URL("https://api.resend.com/contact-properties");
      url.searchParams.set("limit", "100");
      if (after) {
        url.searchParams.set("after", after);
      }
      const listed = await fetch(url, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15_000) });
      if (!listed.ok) {
        logResendFailure("GET /contact-properties", listed.status);
        return false;
      }
      const body = (await listed.json()) as { data?: ContactPropertyRow[]; has_more?: boolean };
      const data = body.data ?? [];
      for (const item of data) {
        if (typeof item.key === "string") {
          known.add(item.key);
        }
      }
      const lastId = data.at(-1)?.id;
      if (!body.has_more || typeof lastId !== "string") {
        break;
      }
      after = lastId;
    }
    for (const property of regionPropertyDefinitions) {
      if (known.has(property.key)) {
        continue;
      }
      await paceResend();
      const created = await fetch("https://api.resend.com/contact-properties", {
        method: "POST",
        headers,
        body: JSON.stringify({ key: property.key, type: "string", fallback_value: property.fallback_value }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!created.ok && created.status !== 409) {
        logResendFailure("POST /contact-properties", created.status);
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

/** Writes the three regional properties on one contact. Empty strings clear the block. */
export async function updateNewsletterContactProperties(
  email: string,
  properties: { region_title: string; region_text: string; region_url: string },
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return false;
  }
  try {
    await paceResend();
    const response = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ properties }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      logResendFailure("PATCH /contacts/{email}", response.status);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
