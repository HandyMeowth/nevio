import { createHmac, timingSafeEqual } from "node:crypto";
import { isCommunityId, type CommunityId } from "@/features/taxes/communities";
import type { UiLocale } from "@/lib/i18n/locale";

/** A confirmation link is valid this long. */
export const confirmationHours = 72;

/** When the person registered as self-employed, in three buckets. Absent means they skipped the question. */
export const newsletterStartYears = ["this-year", "last-year", "earlier"] as const;
export type NewsletterStartYear = (typeof newsletterStartYears)[number];

export const newsletterEditions = ["fiscal", "barcelona", "madrid"] as const;
export type NewsletterEdition = (typeof newsletterEditions)[number];

export const newsletterCities = ["barcelona", "madrid"] as const;
export type NewsletterCity = (typeof newsletterCities)[number];

export type NewsletterConfirmation = {
  email: string;
  locale: UiLocale;
  region: CommunityId | null;
  startYear: NewsletterStartYear | null;
  /** utm_source from the sign-up page, or "direct". */
  source: string;
  edition: NewsletterEdition;
};

export function isNewsletterStartYear(value: string): value is NewsletterStartYear {
  return (newsletterStartYears as readonly string[]).includes(value);
}

export function isNewsletterEdition(value: string): value is NewsletterEdition {
  return (newsletterEditions as readonly string[]).includes(value);
}

export function isNewsletterCity(value: string): value is NewsletterCity {
  return (newsletterCities as readonly string[]).includes(value);
}

/** A campaign tag safe to store. Anything else is treated as a direct visit. */
export function newsletterSource(value: string): string {
  const source = value.trim();
  return /^[A-Za-z0-9_-]{1,64}$/.test(source) ? source : "direct";
}

function signature(
  secret: string,
  email: string,
  locale: UiLocale,
  expires: number,
  profile?: { region: string; startYear: string; source: string; edition?: string },
): string {
  const base = `newsletter:${email}:${locale}:${expires}`;
  const payload = profile
    ? profile.edition
      ? `${base}:${profile.region}:${profile.startYear}:${profile.source}:${profile.edition}`
      : `${base}:${profile.region}:${profile.startYear}:${profile.source}`
    : base;
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function signedEqual(expected: string, given: string): boolean {
  const left = Buffer.from(expected);
  const right = Buffer.from(given);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** The query of the confirmation link. Region, year and edition travel in the signature. Nothing is stored yet. */
export function confirmationQuery(
  secret: string,
  email: string,
  locale: UiLocale,
  now: Date,
  profile: {
    region?: CommunityId | null;
    startYear?: NewsletterStartYear | null;
    source?: string | null;
    edition?: NewsletterEdition | null;
  } = {},
): URLSearchParams {
  const expires = Math.floor(now.getTime() / 1000) + confirmationHours * 3600;
  const region = profile.region ?? "";
  const startYear = profile.startYear ?? "";
  const source = newsletterSource(profile.source ?? "");
  const edition = profile.edition ?? "fiscal";
  const params = new URLSearchParams({
    e: email,
    l: locale,
    x: String(expires),
    r: region,
    y: startYear,
    u: source,
    edition,
    s: signature(secret, email, locale, expires, { region, startYear, source, edition }),
  });
  return params;
}

/** The address, language and optional answers of a confirmation link, or null when it is forged, altered or expired. */
export function readConfirmation(secret: string, query: URLSearchParams, now: Date): NewsletterConfirmation | null {
  const email = query.get("e") ?? "";
  const locale = query.get("l");
  const expires = Number(query.get("x"));
  const given = query.get("s") ?? "";
  if (!email || (locale !== "es" && locale !== "en") || !Number.isInteger(expires) || expires < now.getTime() / 1000) {
    return null;
  }
  const hasEdition = query.has("edition");
  const editionRaw = query.get("edition") ?? "";
  if (hasEdition && !isNewsletterEdition(editionRaw)) {
    return null;
  }
  const edition: NewsletterEdition = hasEdition && isNewsletterEdition(editionRaw) ? editionRaw : "fiscal";
  const extended = query.has("r") || query.has("y") || query.has("u") || hasEdition;
  const regionRaw = query.get("r") ?? "";
  const yearRaw = query.get("y") ?? "";
  const sourceRaw = query.get("u") ?? "";
  const expected = hasEdition
    ? signature(secret, email, locale, expires, { region: regionRaw, startYear: yearRaw, source: sourceRaw, edition })
    : extended
      ? signature(secret, email, locale, expires, { region: regionRaw, startYear: yearRaw, source: sourceRaw })
      : signature(secret, email, locale, expires);
  if (!signedEqual(expected, given)) {
    return null;
  }
  if (regionRaw !== "" && !isCommunityId(regionRaw)) {
    return null;
  }
  if (yearRaw !== "" && !isNewsletterStartYear(yearRaw)) {
    return null;
  }
  if (extended && sourceRaw !== newsletterSource(sourceRaw)) {
    return null;
  }
  return {
    email,
    locale,
    region: regionRaw === "" ? null : regionRaw,
    startYear: yearRaw === "" ? null : yearRaw,
    source: extended ? sourceRaw : "direct",
    edition,
  };
}
