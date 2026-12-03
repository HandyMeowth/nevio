import type { SupabaseClient } from "@supabase/supabase-js";
import { freeAccessEmails } from "@/features/billing/access";
import { hasPaidPlan } from "@/features/billing/plan";
import { BillingStoreError, readSubscription } from "@/features/billing/services/store";

/**
 * True when this user may use the paid features: an active subscription, or an address on the
 * free-access list. When the subscription cannot be read the answer is no: a paid feature is
 * never opened by a failure.
 */
export async function hasPlanAccess(supabase: SupabaseClient, user: { id: string; email: string }, now: Date = new Date()): Promise<boolean> {
  if (freeAccessEmails(process.env.PAID_PLAN_FREE_EMAILS).has(user.email.trim().toLowerCase())) {
    return true;
  }
  try {
    return hasPaidPlan(await readSubscription(supabase, user.id), now);
  } catch (error) {
    if (error instanceof BillingStoreError) {
      return false;
    }
    throw error;
  }
}
