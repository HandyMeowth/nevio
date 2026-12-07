/**
 * The Fundador offer, decided by Benoit on 7 December 2026: 50% off for as long as the subscription lasts,
 * for the first 50 subscribers. It lives in Stripe as a coupon (50%, duration forever) and a promotion code
 * limited to 50 redemptions. NEVIO reads the places left from Stripe and applies the code at Checkout.
 */
export const founderPercentOff = 50;
export const founderPlaces = 50;

export type FounderPlaces = { left: number; total: number };

/** The price with the founder discount, rounded to the cent as Stripe rounds it. */
export function founderPriceMinor(priceMinor: number): number {
  return Math.round((priceMinor * (100 - founderPercentOff)) / 100);
}

/** Places left from what Stripe says of the promotion code. Null when the offer is over or not set. */
export function founderPlacesLeft(code: { active: boolean; max_redemptions: number | null; times_redeemed: number }): FounderPlaces | null {
  if (!code.active) return null;
  const total = code.max_redemptions ?? founderPlaces;
  const left = Math.max(0, total - code.times_redeemed);
  return left > 0 ? { left, total } : null;
}
