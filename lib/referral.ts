/**
 * Ambassador referrals (Stackedge partner program): a link carries ?via=<slug>, the browser
 * keeps it 90 days in the se_via cookie, and the Stripe checkout writes it in the session's
 * metadata. Magnet reads it from the Stripe webhook and pays the ambassador 30 % for 12 months.
 */
export const VIA_COOKIE = "se_via";
export const VIA_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

/** A slug we accept: lower case letters, digits and dashes, 2 to 40 characters. */
export function cleanVia(value: string | null | undefined): string | null {
  const slug = (value ?? "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{1,39}$/.test(slug) ? slug : null;
}

/** The metadata to merge into a Stripe checkout session (and its subscription), or nothing. */
export function viaMetadata(via: string | null): { via?: string } {
  return via ? { via } : {};
}
