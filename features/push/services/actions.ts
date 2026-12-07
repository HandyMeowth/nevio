"use server";

import { getSessionContext } from "@/lib/auth/session";
import { deleteSubscription, saveSubscription, subscriptionSchema } from "@/features/push/services/subscriptions";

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
