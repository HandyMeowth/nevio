import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

export class BillingStoreError extends Error {
  constructor(public readonly reason: "read") {
    super("Billing store: read");
    this.name = "BillingStoreError";
  }
}

const subscriptionRow = z.object({
  status: z.string(),
  price_id: z.string().nullable(),
  current_period_end: z.string().nullable(),
  cancel_at_period_end: z.boolean(),
  stripe_customer_id: z.string(),
});

export type SubscriptionRecord = {
  status: string;
  priceId: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId: string;
};

const columns = "status, price_id, current_period_end, cancel_at_period_end, stripe_customer_id";

/** The signed-in user's subscription, or null when they have never subscribed. */
export async function readSubscription(supabase: SupabaseClient, userId: string): Promise<SubscriptionRecord | null> {
  const result = await supabase.from("subscriptions").select(columns).eq("user_id", userId).maybeSingle();
  if (result.error) {
    throw new BillingStoreError("read");
  }
  if (!result.data) {
    return null;
  }
  const row = subscriptionRow.safeParse(result.data);
  if (!row.success) {
    throw new BillingStoreError("read");
  }
  return {
    status: row.data.status,
    priceId: row.data.price_id,
    currentPeriodEnd: row.data.current_period_end,
    cancelAtPeriodEnd: row.data.cancel_at_period_end,
    stripeCustomerId: row.data.stripe_customer_id,
  };
}
