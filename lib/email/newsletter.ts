import { isCommunityId, type CommunityId } from "@/features/taxes/communities";
import { legalOwner } from "@/lib/legal/owner";
import type { UiLocale } from "@/lib/i18n/locale";

/** Loaded only when a segment is read or stored, so the sign-up action can import this file. */
async function adminClient() {
  const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
  return createSupabaseAdminClient();
}

/**
 * The newsletter lives in Resend. Each language and region has its own segment,
 * `newsletter-{locale}-{region}`, created the first time someone confirms it and remembered in
 * `newsletter_segments`. `general` is the segment of an address with no community.
 * RESEND_NEWSLETTER_SEGMENT_ES still marks the newsletter as open: without it the form stays closed.
 * Issues go to the remembered segments, not to those two language segments.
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
    const headers = { Authorization: `Bearer ${key}` };
    const response = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ email, unsubscribed: false, segments: [{ id: segment }] }),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) {
      return true;
    }
    // A second confirmation finds the contact already there. The segment move still has to run.
    const existing = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    });
    return existing.ok;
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

/** `newsletter-es-MD`, or `newsletter-en-general` when the person skipped the community. */
export function newsletterSegmentKey(locale: UiLocale, region: CommunityId | null): string {
  return `newsletter-${locale}-${region ?? "general"}`;
}

export function parseNewsletterSegmentKey(key: string): { locale: UiLocale; region: CommunityId | null } | null {
  const match = /^newsletter-(es|en)-(general|[A-Z]{2})$/.exec(key);
  if (!match) {
    return null;
  }
  const locale = match[1] === "en" ? "en" : "es";
  if (match[2] === "general") {
    return { locale, region: null };
  }
  return isCommunityId(match[2]) ? { locale, region: match[2] } : null;
}

export type StoredNewsletterSegment = {
  key: string;
  segmentId: string;
  locale: UiLocale;
  region: CommunityId | null;
};

async function storedSegmentId(key: string): Promise<string | null | "error"> {
  try {
    const admin = await adminClient();
    const result = await admin.from("newsletter_segments").select("segment_id").eq("key", key).maybeSingle();
    if (result.error) {
      return "error";
    }
    if (!result.data) {
      return null;
    }
    return typeof result.data.segment_id === "string" ? result.data.segment_id : "error";
  } catch {
    return "error";
  }
}

async function rememberSegment(key: string, segmentId: string): Promise<string | null> {
  const admin = await adminClient();
  const inserted = await admin.from("newsletter_segments").insert({ key, segment_id: segmentId });
  if (!inserted.error) {
    return segmentId;
  }
  const stored = await storedSegmentId(key);
  return stored === "error" ? null : stored;
}

/** Creates `newsletter-{locale}-{region}` in Resend when this app has not remembered it yet. */
async function createResendSegment(name: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return null;
  }
  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  try {
    const response = await fetch("https://api.resend.com/segments", {
      method: "POST",
      headers,
      body: JSON.stringify({ name }),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) {
      const body = (await response.json()) as { id?: unknown };
      return typeof body.id === "string" ? body.id : null;
    }
    // The name can already exist when a previous attempt created it and failed to remember the id.
    const listed = await fetch("https://api.resend.com/segments?limit=100", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!listed.ok) {
      return null;
    }
    const body = (await listed.json()) as { data?: { id?: unknown; name?: unknown }[] };
    const found = body.data?.find((item) => item.name === name);
    return typeof found?.id === "string" ? found.id : null;
  } catch {
    return null;
  }
}

/**
 * The id of `newsletter-{locale}-{region}`. Region is a community code, or `general` when none was given.
 * The id is created once and remembered in `newsletter_segments`.
 */
export async function newsletterSegmentId(locale: UiLocale, region: CommunityId | null): Promise<string | null> {
  const key = newsletterSegmentKey(locale, region);
  const stored = await storedSegmentId(key);
  if (stored === "error") {
    return null;
  }
  if (stored) {
    return stored;
  }
  const created = await createResendSegment(key);
  if (!created) {
    return null;
  }
  try {
    return await rememberSegment(key, created);
  } catch {
    return null;
  }
}

async function contactOnSegment(email: string, segmentId: string, method: "POST" | "DELETE"): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return false;
  }
  try {
    const response = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`, {
      method,
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) {
      return true;
    }
    // Already on the segment, or already gone: the list is where we wanted it.
    return (method === "POST" && response.status === 409) || (method === "DELETE" && response.status === 404);
  } catch {
    return false;
  }
}

/**
 * Adds the contact to the segment of this language and region.
 * A different previous region (or language) is removed, so a reconfirmation does not leave them on both.
 */
export async function syncNewsletterSegment(
  email: string,
  locale: UiLocale,
  region: CommunityId | null,
  previous: { locale: UiLocale; region: CommunityId | null } | null,
): Promise<boolean> {
  const segmentId = await newsletterSegmentId(locale, region);
  if (!segmentId || !(await contactOnSegment(email, segmentId, "POST"))) {
    return false;
  }
  if (!previous) {
    return true;
  }
  const nextKey = newsletterSegmentKey(locale, region);
  const previousKey = newsletterSegmentKey(previous.locale, previous.region);
  if (previousKey === nextKey) {
    return true;
  }
  const oldId = await storedSegmentId(previousKey);
  if (oldId === "error") {
    return false;
  }
  return oldId === null || contactOnSegment(email, oldId, "DELETE");
}

/** Every segment this app has created, so a send can address each one and no other. */
export async function listNewsletterSegments(): Promise<{ ok: true; segments: StoredNewsletterSegment[] } | { ok: false }> {
  try {
    const admin = await adminClient();
    const result = await admin.from("newsletter_segments").select("key, segment_id");
    if (result.error || !result.data) {
      return { ok: false };
    }
    const segments: StoredNewsletterSegment[] = [];
    for (const row of result.data) {
      const parsed = typeof row.key === "string" ? parseNewsletterSegmentKey(row.key) : null;
      if (!parsed || typeof row.segment_id !== "string") {
        continue;
      }
      segments.push({ key: row.key, segmentId: row.segment_id, locale: parsed.locale, region: parsed.region });
    }
    segments.sort((left, right) => left.key.localeCompare(right.key));
    return { ok: true, segments };
  } catch {
    return { ok: false };
  }
}
