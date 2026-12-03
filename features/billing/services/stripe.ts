import "server-only";

import Stripe from "stripe";

export function createStripeClient(env: NodeJS.ProcessEnv = process.env): Stripe {
  const key = env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (key === "") {
    throw new Error("STRIPE_SECRET_KEY is not set. Refusing to create a Stripe client.");
  }
  return new Stripe(key);
}

export function stripePriceId(interval: "month" | "year", env: NodeJS.ProcessEnv = process.env): string | null {
  const name = interval === "month" ? "STRIPE_PRICE_MONTHLY" : "STRIPE_PRICE_YEARLY";
  const value = env[name]?.trim() ?? "";
  return value === "" ? null : value;
}

/** Stripe Tax at Checkout. Off unless the value is exactly "true". */
export function stripeAutomaticTax(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.STRIPE_AUTOMATIC_TAX === "true";
}
