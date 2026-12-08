"use server";

import { getSessionContext } from "@/lib/auth/session";
import { deleteSubscription, pushToUser, saveSubscription, subscriptionSchema } from "@/features/push/services/subscriptions";

/** Saves the push subscription of this browser for the signed-in person. */
export async function subscribePushAction(raw: unknown): Promise<boolean> {
  const context = await getSessionContext();
  if (!context) return false;
  const parsed = subscriptionSchema.safeParse(raw);
  if (!parsed.success) return false;
  return saveSubscription(context.supabase, context.user.id, parsed.data);
}

export async function unsubscribePushAction(endpoint: unknown): Promise<boolean> {
  const context = await getSessionContext();
  if (!context || typeof endpoint !== "string" || endpoint.length > 1000) return false;
  return deleteSubscription(context.supabase, context.user.id, endpoint);
}

/** Sends a test alert to the person's own devices, so they can see it works. */
export async function testPushAction(locale: unknown): Promise<boolean> {
  const context = await getSessionContext();
  if (!context) return false;
  const es = locale !== "en";
  const sent = await pushToUser(context.supabase, context.user.id, {
    title: es ? "Avisos de NEVIO activados" : "NEVIO alerts are on",
    body: es ? "Así te avisaremos unos días antes de cada plazo." : "This is how we will alert you a few days before each deadline.",
    url: "/calendar",
    tag: "nevio-test",
  });
  return sent > 0;
}
