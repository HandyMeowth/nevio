import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import webpush from "web-push";
import { z } from "zod";

export const subscriptionSchema = z.object({
  endpoint: z.string().url().startsWith("https://").max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(4).max(100) }),
});

export type PushPayload = { title: string; body: string; url: string; tag: string };

/** The VAPID keys, or null while they are not set: push is then off and nothing else changes. */
export function readVapid(env: NodeJS.ProcessEnv = process.env): { publicKey: string; privateKey: string; subject: string } | null {
  const publicKey = env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ?? "";
  const privateKey = env.VAPID_PRIVATE_KEY?.trim() ?? "";
  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey, subject: "mailto:hello@stackedge.ai" };
}

export async function saveSubscription(supabase: SupabaseClient, userId: string, subscription: z.infer<typeof subscriptionSchema>): Promise<boolean> {
  // The same browser subscribing again replaces its row.
  await supabase.from("push_subscriptions").delete().eq("endpoint", subscription.endpoint).eq("user_id", userId);
  const saved = await supabase
    .from("push_subscriptions")
    .insert({ user_id: userId, endpoint: subscription.endpoint, p256dh: subscription.keys.p256dh, auth: subscription.keys.auth });
  return !saved.error;
}

export async function deleteSubscription(supabase: SupabaseClient, userId: string, endpoint: string): Promise<boolean> {
  const removed = await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint).eq("user_id", userId);
  return !removed.error;
}

/**
 * Sends one notification to every browser of a person. A browser that gave up (404, 410) is
 * dropped. Returns how many accepted it. Never throws: a reminder email does not depend on it.
 */
export async function pushToUser(admin: SupabaseClient, userId: string, payload: PushPayload): Promise<number> {
  const vapid = readVapid();
  if (!vapid) return 0;
  const found = await admin.from("push_subscriptions").select("endpoint, p256dh, auth").eq("user_id", userId);
  const rows = z.array(z.object({ endpoint: z.string(), p256dh: z.string(), auth: z.string() })).safeParse(found.data ?? []);
  if (found.error || !rows.success) return 0;
  let accepted = 0;
  for (const row of rows.data) {
    try {
      await webpush.sendNotification({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } }, JSON.stringify(payload), {
        vapidDetails: vapid,
        TTL: 60 * 60 * 24,
      });
      accepted += 1;
    } catch (error) {
      const status = error && typeof error === "object" && "statusCode" in error ? Number(error.statusCode) : 0;
      if (status === 404 || status === 410) {
        await admin.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
      }
    }
  }
  return accepted;
}
