import { describe, expect, it } from "vitest";
import { canManageSubscription, hasPaidPlan, type PlanSubscription } from "@/features/billing/plan";

const now = new Date("2026-06-15T12:00:00.000Z");
const before = "2026-06-01T00:00:00.000Z";
const after = "2026-07-01T00:00:00.000Z";

function subscription(status: string, currentPeriodEnd: string | null): PlanSubscription {
  return { status, currentPeriodEnd };
}

describe("hasPaidPlan", () => {
  it("is false without a subscription", () => {
    expect(hasPaidPlan(null, now)).toBe(false);
  });

  it("counts active and trialing, including when the stored period end is already past", () => {
    expect(hasPaidPlan(subscription("active", before), now)).toBe(true);
    expect(hasPaidPlan(subscription("active", null), now)).toBe(true);
    expect(hasPaidPlan(subscription("trialing", after), now)).toBe(true);
  });

  it("counts canceled only while now is before the period end", () => {
    const end = now.toISOString();
    expect(hasPaidPlan(subscription("canceled", after), now)).toBe(true);
    expect(hasPaidPlan(subscription("canceled", end), new Date(now.getTime() - 1))).toBe(true);
    expect(hasPaidPlan(subscription("canceled", end), now)).toBe(false);
    expect(hasPaidPlan(subscription("canceled", before), now)).toBe(false);
    expect(hasPaidPlan(subscription("canceled", null), now)).toBe(false);
    expect(hasPaidPlan(subscription("canceled", "not-a-date"), now)).toBe(false);
  });

  it("does not count a subscription that is unpaid, incomplete, paused or past due", () => {
    for (const status of ["past_due", "unpaid", "incomplete", "incomplete_expired", "paused"]) {
      expect(hasPaidPlan(subscription(status, after), now)).toBe(false);
    }
  });
});

describe("canManageSubscription", () => {
  it("offers the portal for a paid plan and for a subscription Stripe still holds", () => {
    expect(canManageSubscription(null, now)).toBe(false);
    expect(canManageSubscription(subscription("active", after), now)).toBe(true);
    expect(canManageSubscription(subscription("canceled", after), now)).toBe(true);
    expect(canManageSubscription(subscription("past_due", after), now)).toBe(true);
    expect(canManageSubscription(subscription("paused", null), now)).toBe(true);
  });

  it("returns to Checkout once the subscription has ended", () => {
    expect(canManageSubscription(subscription("canceled", before), now)).toBe(false);
    expect(canManageSubscription(subscription("incomplete_expired", after), now)).toBe(false);
  });
});
