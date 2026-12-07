import "server-only";

import { founderPlacesLeft, type FounderPlaces } from "@/features/billing/founder";
import { createStripeClient } from "@/features/billing/services/stripe";

/** The Stripe promotion code of the offer (promo_…). Not a secret: it only names the code. */
export function founderPromotionCodeId(env: NodeJS.ProcessEnv = process.env): string | null {
  const value = env.STRIPE_FOUNDER_PROMOTION_CODE?.trim() ?? "";
  return value.startsWith("promo_") ? value : null;
}

/** Places left in the offer, from Stripe. Null when it is not set, over, or Stripe does not answer. */
export async function readFounderPlaces(): Promise<FounderPlaces | null> {
  const id = founderPromotionCodeId();
  if (!id) return null;
  try {
    const code = await createStripeClient().promotionCodes.retrieve(id);
    return founderPlacesLeft(code);
  } catch {
    return null;
  }
}
