"use server";

import { redirect } from "next/navigation";
import { canManageSubscription } from "@/features/billing/plan";
import { readerOfferFor } from "@/features/billing/reader-offer";
import { founderPromotionCodeId, readFounderPlaces } from "@/features/billing/services/founder";
import { createStripeClient, stripeAutomaticTax, stripePriceId } from "@/features/billing/services/stripe";
import { BillingStoreError, readSubscription, type SubscriptionRecord } from "@/features/billing/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext, type SessionContext } from "@/lib/auth/session";
import { uiLocale, type UiLocale } from "@/lib/i18n/locale";
import { viaMetadata } from "@/lib/referral";
import { readVia } from "@/lib/referral-server";
import { siteUrl } from "@/lib/site";

export type BillingState = { status: "idle" } | { status: "error"; code: "unavailable" | "save" | "reader" };

/**
 * Why Stripe refused, for the server log: the kind of error, its code and the HTTP status.
 * Never the message, which can quote a key or an email address.
 */
function logStripeFailure(step: "checkout" | "portal", error: unknown) {
  const detail = typeof error === "object" && error !== null ? (error as { type?: unknown; code?: unknown; statusCode?: unknown; param?: unknown }) : {};
  const text = (value: unknown) => (typeof value === "string" || typeof value === "number" ? value : null);
  console.error(JSON.stringify({ source: "stripe", step, type: text(detail.type), code: text(detail.code), status: text(detail.statusCode), param: text(detail.param) }));
}

type ReadyAccount = { context: SessionContext; locale: UiLocale };

function isBillingState(value: ReadyAccount | BillingState): value is BillingState {
  return "status" in value;
}

async function requireAccount(): Promise<ReadyAccount | BillingState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/settings"));
  }
  let snapshot;
  try {
    snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  return { context, locale: uiLocale(snapshot.profile.preferredLanguage) };
}

async function ownSubscription(context: SessionContext): Promise<SubscriptionRecord | null | BillingState> {
  try {
    return await readSubscription(context.supabase, context.user.id);
  } catch (error) {
    if (error instanceof BillingStoreError) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
}

function isReadError(value: SubscriptionRecord | null | BillingState): value is BillingState {
  return value !== null && "code" in value;
}

/** Starts Stripe Checkout for the monthly or yearly price. The browser is sent to Stripe. */
export async function startCheckoutAction(_previous: BillingState, form: FormData): Promise<BillingState> {
  const interval = form.get("interval");
  if (interval !== "month" && interval !== "year") {
    return { status: "error", code: "save" };
  }
  const ready = await requireAccount();
  if (isBillingState(ready)) {
    return ready;
  }
  const price = stripePriceId(interval);
  if (!price) {
    return { status: "error", code: "unavailable" };
  }
  const existing = await ownSubscription(ready.context);
  if (isReadError(existing)) {
    return existing;
  }
  if (canManageSubscription(existing, new Date())) {
    return { status: "error", code: "save" };
  }
  const customerId = existing?.stripeCustomerId ?? null;
  const email = ready.context.user.email.trim();
  if (!customerId && !email.includes("@")) {
    return { status: "error", code: "unavailable" };
  }

  const typedCode = form.get("code");
  const readerCode = typeof typedCode === "string" ? typedCode : "";
  const offer = readerOfferFor(readerCode, new Date());
  // A typed code that does not match starts no Checkout. A blank field is optional.
  if (readerCode.trim() !== "" && offer === null) {
    return { status: "error", code: "reader" };
  }

  // While places are left, the Fundador code is applied for the person: nothing to type.
  const founderCode = (await readFounderPlaces()) ? founderPromotionCodeId() : null;

  const via = await readVia();
  const metadata = { user_id: ready.context.user.id, ...viaMetadata(via), ...(offer ? { reader_offer: offer.code } : {}) };
  let url: string | null;
  try {
    const stripe = createStripeClient();
    const session = await stripe.checkout.sessions.create({
      ...(founderCode ? { discounts: [{ promotion_code: founderCode }] } : {}),
      mode: "subscription",
      client_reference_id: ready.context.user.id,
      locale: ready.locale,
      line_items: [{ price, quantity: 1 }],
      success_url: `${siteUrl}/settings?billing=success`,
      cancel_url: `${siteUrl}/settings?billing=cancel`,
      metadata,
      subscription_data: {
        ...(offer ? { trial_period_days: offer.trialDays } : {}),
        metadata,
      },
      // The shape of this integration, as set by the Stripe implementation plan: hosted Checkout, on the web.
      ui_mode: "hosted_page",
      origin_context: "web",
      integration_identifier: "hosted_web_0001",
      // The buyers are self-employed and deduct the expense: the invoice needs their address and their NIF.
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      ...(stripeAutomaticTax() ? { automatic_tax: { enabled: true } } : {}),
      // With an existing customer, Stripe saves the name and address typed at Checkout only when told to.
      ...(customerId ? { customer: customerId, customer_update: { name: "auto", address: "auto" } } : { customer_email: email }),
    });
    url = session.url;
  } catch (error) {
    logStripeFailure("checkout", error);
    return { status: "error", code: "save" };
  }
  if (!url) {
    return { status: "error", code: "save" };
  }
  redirect(url);
}

/** Opens the Stripe customer portal, where the person can change or cancel the subscription. */
export async function openPortalAction(_previous: BillingState, form: FormData): Promise<BillingState> {
  if (form.get("portal") !== "1") {
    return { status: "error", code: "save" };
  }
  const ready = await requireAccount();
  if (isBillingState(ready)) {
    return ready;
  }
  const existing = await ownSubscription(ready.context);
  if (isReadError(existing)) {
    return existing;
  }
  if (!existing) {
    return { status: "error", code: "save" };
  }

  let url: string;
  try {
    const stripe = createStripeClient();
    const session = await stripe.billingPortal.sessions.create({
      customer: existing.stripeCustomerId,
      return_url: `${siteUrl}/settings`,
      locale: ready.locale,
    });
    url = session.url;
  } catch (error) {
    logStripeFailure("portal", error);
    return { status: "error", code: "unavailable" };
  }
  redirect(url);
}
