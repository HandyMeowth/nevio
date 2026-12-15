/**
 * The reader offer: two free months of the NEVIO plan, as a Stripe trial, not a coupon.
 * Checkout still applies the Fundador discount on its own.
 * The offer lasts through validTo. The next UTC day returns null.
 */
export const readerOffer = {
  code: "EXPATDAILY",
  trialDays: 60,
  validTo: "2027-02-28",
} as const;

export type ReaderOffer = typeof readerOffer;

/** The offer for this code, or null when it is unknown, blank, or past validTo. Case and spaces do not count. */
export function readerOfferFor(code: string, today: Date): ReaderOffer | null {
  const normalized = code.replace(/\s+/g, "").toUpperCase();
  if (normalized !== readerOffer.code) {
    return null;
  }
  if (Number.isNaN(today.getTime())) {
    return null;
  }
  const day = today.toISOString().slice(0, 10);
  if (day > readerOffer.validTo) {
    return null;
  }
  return readerOffer;
}
