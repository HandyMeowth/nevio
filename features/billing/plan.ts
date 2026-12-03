/** NEVIO, the only paid plan. Amounts are integer cents. Prices are before VAT. */
export const planName = "NEVIO";
export const planCurrency = "EUR";
export const monthlyPriceMinor = 990;
export const yearlyPriceMinor = 9900;

export type PlanSubscription = {
  status: string;
  currentPeriodEnd: string | null;
};

/**
 * True when the person still has the paid plan.
 * Active and trialing count. Canceled counts only while now is before currentPeriodEnd.
 */
export function hasPaidPlan(subscription: PlanSubscription | null, now: Date): boolean {
  if (!subscription) {
    return false;
  }
  if (subscription.status === "active" || subscription.status === "trialing") {
    return true;
  }
  if (subscription.status !== "canceled" || subscription.currentPeriodEnd === null) {
    return false;
  }
  const end = Date.parse(subscription.currentPeriodEnd);
  return Number.isFinite(end) && now.getTime() < end;
}

/**
 * Settings offers the customer portal while Stripe still has a subscription to manage.
 * A canceled subscription whose period is over, and an expired incomplete one, go back to Checkout.
 */
export function canManageSubscription(subscription: PlanSubscription | null, now: Date): boolean {
  if (!subscription) {
    return false;
  }
  if (hasPaidPlan(subscription, now)) {
    return true;
  }
  return subscription.status !== "canceled" && subscription.status !== "incomplete_expired";
}
