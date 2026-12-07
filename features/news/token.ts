import { createHmac, timingSafeEqual } from "node:crypto";
import type { UiLocale } from "@/lib/i18n/locale";

/** A confirmation link is valid this long. */
export const confirmationHours = 72;

function signature(secret: string, email: string, locale: UiLocale, expires: number): string {
  return createHmac("sha256", secret).update(`newsletter:${email}:${locale}:${expires}`).digest("base64url");
}

/** The query of the confirmation link: the address, the language, an expiry and a signature. */
export function confirmationQuery(secret: string, email: string, locale: UiLocale, now: Date): URLSearchParams {
  const expires = Math.floor(now.getTime() / 1000) + confirmationHours * 3600;
  return new URLSearchParams({ e: email, l: locale, x: String(expires), s: signature(secret, email, locale, expires) });
}

/** The address and language of a confirmation link, or null when it is forged, altered or expired. */
export function readConfirmation(secret: string, query: URLSearchParams, now: Date): { email: string; locale: UiLocale } | null {
  const email = query.get("e") ?? "";
  const locale = query.get("l");
  const expires = Number(query.get("x"));
  const given = query.get("s") ?? "";
  if (!email || (locale !== "es" && locale !== "en") || !Number.isInteger(expires) || expires < now.getTime() / 1000) {
    return null;
  }
  const expected = Buffer.from(signature(secret, email, locale, expires));
  const actual = Buffer.from(given);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? { email, locale } : null;
}
