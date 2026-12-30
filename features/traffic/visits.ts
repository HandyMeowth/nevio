import { isProtectedPath } from "@/lib/auth/paths";

/**
 * Anonymous counts for the public pages. A count is a page, where the visitor came from and a
 * time. There is no cookie, no identifier and no IP address, so a count is not about a person.
 */
export type SiteEventKind = "view" | "signup";

export const DIRECT_SOURCE = "direct";
export const INTERNAL_SOURCE = "interne";

/** A source label we store: a campaign name or a site, lower case, 1 to 64 characters. */
export function cleanSource(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const label = value.trim().toLowerCase().replace(/^www\./, "");
  return /^[a-z0-9][a-z0-9._-]{0,63}$/.test(label) ? label : null;
}

/** The page to count, without its query. Null when it is not a page path. */
export function cleanPath(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const path = value.split(/[?#]/)[0] ?? "";
  if (!path.startsWith("/") || path.startsWith("//") || path.length > 200 || /[\s\\]/.test(path)) {
    return null;
  }
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

/** Only the public pages are counted: nothing inside the account, no API route. */
export function countablePath(path: string): boolean {
  return !isProtectedPath(path) && !path.startsWith("/api/") && !path.startsWith("/auth/") && path !== "/reset-password";
}

/**
 * Where an arrival comes from: the campaign named in the link (utm_source), else the site that
 * linked here, else "direct". An arrival from one of our own pages is not an arrival.
 */
export function arrivalSource(input: { utmSource: string | null; referrer: string; host: string }): { source: string; landing: boolean } {
  const campaign = cleanSource(input.utmSource);
  if (campaign) {
    return { source: campaign, landing: true };
  }
  let referrerHost = "";
  try {
    referrerHost = input.referrer ? new URL(input.referrer).hostname : "";
  } catch {
    referrerHost = "";
  }
  if (!referrerHost) {
    return { source: DIRECT_SOURCE, landing: true };
  }
  if (referrerHost === input.host) {
    return { source: INTERNAL_SOURCE, landing: false };
  }
  return { source: cleanSource(referrerHost) ?? DIRECT_SOURCE, landing: true };
}

/** Programs that announce themselves as robots are not counted. */
export function looksAutomated(userAgent: string | null): boolean {
  return !userAgent || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|node-fetch|axios/i.test(userAgent);
}
