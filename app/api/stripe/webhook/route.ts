import Stripe from "stripe";
import { z } from "zod";
import { isUuid } from "@/features/documents/files";
import { createStripeClient } from "@/features/billing/services/stripe";
import { sendEmail } from "@/lib/email/send";
import { legalOwner } from "@/lib/legal/owner";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const privateHeaders = { "Cache-Control": "no-store" };

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;
type Outcome = "saved" | "current" | "ignored" | "unlinked" | "gone" | "failed" | "alerted";

function respond(ok: boolean, status: number) {
  return Response.json({ ok }, { status, headers: privateHeaders });
}

function log(type: string, outcome: string) {
  console.info(JSON.stringify({ source: "stripe-webhook", type, outcome }));
}

function referenceId(value: string | { id: string } | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const id = typeof value === "string" ? value : value.id;
  return id.length > 0 && id.length <= 255 ? id : null;
}

function priceIdOf(subscription: Stripe.Subscription): string | null {
  const price = subscription.items?.data[0]?.price;
  if (!price || price.id.length < 1 || price.id.length > 255) {
    return null;
  }
  return price.id;
}

/** The latest item period end. This API version keeps the period on the item, not the subscription. */
function periodEndOf(subscription: Stripe.Subscription): string | null {
  let latest = -1;
  for (const item of subscription.items?.data ?? []) {
    if (Number.isInteger(item.current_period_end) && item.current_period_end > latest) {
      latest = item.current_period_end;
    }
  }
  return latest < 0 ? null : new Date(latest * 1000).toISOString();
}

const userIdRow = z.object({ user_id: z.string().uuid() });

/**
 * Whose subscription this is. The rows NEVIO already holds for the Stripe subscription or the
 * Stripe customer decide first. The metadata set at Checkout is only the fallback, for the
 * first event of a new customer.
 */
async function userIdFor(admin: AdminClient, subscription: Stripe.Subscription): Promise<string | null> {
  const customerId = referenceId(subscription.customer);
  const bySubscription = await admin.from("subscriptions").select("user_id").eq("stripe_subscription_id", subscription.id).maybeSingle();
  if (bySubscription.error) {
    throw new Error("subscription lookup failed");
  }
  const parsedSubscription = userIdRow.safeParse(bySubscription.data);
  if (parsedSubscription.success) {
    return parsedSubscription.data.user_id;
  }
  if (!customerId) {
    return metadataUserId(subscription);
  }
  const byCustomer = await admin.from("subscriptions").select("user_id").eq("stripe_customer_id", customerId).maybeSingle();
  if (byCustomer.error) {
    throw new Error("subscription lookup failed");
  }
  const parsedCustomer = userIdRow.safeParse(byCustomer.data);
  if (parsedCustomer.success) {
    return parsedCustomer.data.user_id;
  }
  return metadataUserId(subscription);
}

function metadataUserId(subscription: Stripe.Subscription): string | null {
  const fromMetadata = subscription.metadata.user_id;
  return typeof fromMetadata === "string" && isUuid(fromMetadata) ? fromMetadata : null;
}

/**
 * Upserts one row. A retry of the same event writes the same row. An older event does not
 * overwrite a row already updated by a later event.
 */
async function saveSubscription(admin: AdminClient, userId: string, subscription: Stripe.Subscription, eventCreated: number): Promise<Outcome> {
  const customerId = referenceId(subscription.customer);
  const status = subscription.status;
  if (!customerId || status.length < 1 || status.length > 32) {
    return "failed";
  }
  const existing = await admin.from("subscriptions").select("updated_at").eq("user_id", userId).maybeSingle();
  if (existing.error) {
    return "failed";
  }
  const stored = z.object({ updated_at: z.string() }).safeParse(existing.data);
  if (stored.success) {
    const storedAt = Date.parse(stored.data.updated_at);
    if (Number.isFinite(storedAt) && storedAt > eventCreated * 1000) {
      return "current";
    }
  }
  const written = await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: referenceId(subscription.id),
      status,
      price_id: priceIdOf(subscription),
      current_period_end: periodEndOf(subscription),
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date(eventCreated * 1000).toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (!written.error) {
    return "saved";
  }
  // 23503: the account was already deleted. Nothing to retry.
  return written.error.code === "23503" ? "gone" : "failed";
}

async function fromCheckout(admin: AdminClient, event: Stripe.CheckoutSessionCompletedEvent): Promise<Outcome> {
  const session = event.data.object;
  if (session.mode !== "subscription") {
    return "ignored";
  }
  const subscriptionId = referenceId(session.subscription);
  if (!subscriptionId) {
    return "ignored";
  }
  const subscription = await createStripeClient().subscriptions.retrieve(subscriptionId);
  const referenced = session.client_reference_id;
  const userId = typeof referenced === "string" && isUuid(referenced) ? referenced : await userIdFor(admin, subscription);
  if (!userId) {
    return "unlinked";
  }
  return saveSubscription(admin, userId, subscription, event.created);
}

async function fromSubscription(
  admin: AdminClient,
  event: Stripe.CustomerSubscriptionCreatedEvent | Stripe.CustomerSubscriptionUpdatedEvent | Stripe.CustomerSubscriptionDeletedEvent,
): Promise<Outcome> {
  const userId = await userIdFor(admin, event.data.object);
  if (!userId) {
    return "unlinked";
  }
  return saveSubscription(admin, userId, event.data.object, event.created);
}

/**
 * A renewal was paid, or its payment failed. The subscription is read again from Stripe,
 * so the stored status and period end follow what Stripe holds now.
 */
async function fromInvoice(admin: AdminClient, event: Stripe.InvoicePaidEvent | Stripe.InvoicePaymentFailedEvent): Promise<Outcome> {
  const subscriptionId = referenceId(event.data.object.parent?.subscription_details?.subscription);
  if (!subscriptionId) {
    return "ignored";
  }
  const subscription = await createStripeClient().subscriptions.retrieve(subscriptionId);
  const userId = await userIdFor(admin, subscription);
  if (!userId) {
    return "unlinked";
  }
  return saveSubscription(admin, userId, subscription, event.created);
}

/**
 * A dispute or an early fraud warning needs a person: the owner gets an email with the
 * Stripe ids only, and handles it in the Stripe dashboard. No customer data is sent or logged.
 */
async function alertOwner(event: Stripe.ChargeDisputeCreatedEvent | Stripe.RadarEarlyFraudWarningCreatedEvent): Promise<Outcome> {
  const accepted = await sendEmail({
    to: legalOwner.email,
    subject: event.type === "charge.dispute.created" ? "NEVIO: a payment was disputed" : "NEVIO: early fraud warning on a payment",
    text: [`Stripe event: ${event.type}`, `Event id: ${event.id}`, `Object id: ${event.data.object.id}`, "Open the Stripe dashboard to answer it. A dispute has a deadline."].join("\n"),
  });
  // Without the mail provider the event is still accepted: Stripe also sends its own email to the account owner.
  return accepted ? "alerted" : "ignored";
}

// Stripe calls this. The signature is checked on the raw body. The body is not logged.
export async function POST(request: Request) {
  const payload = await request.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  if (secret === "") {
    log("none", "config");
    return respond(false, 500);
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    log("none", "signature");
    return respond(false, 400);
  }
  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    log("none", "signature");
    return respond(false, 400);
  }

  let admin: AdminClient;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    log(event.type, "config");
    return respond(false, 500);
  }

  try {
    let outcome: Outcome = "ignored";
    if (event.type === "checkout.session.completed") {
      outcome = await fromCheckout(admin, event);
    } else if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      outcome = await fromSubscription(admin, event);
    } else if (event.type === "invoice.paid" || event.type === "invoice.payment_failed") {
      outcome = await fromInvoice(admin, event);
    } else if (event.type === "charge.dispute.created" || event.type === "radar.early_fraud_warning.created") {
      outcome = await alertOwner(event);
    }
    log(event.type, outcome);
    return respond(outcome !== "failed", outcome === "failed" ? 500 : 200);
  } catch {
    log(event.type, "failed");
    return respond(false, 500);
  }
}
