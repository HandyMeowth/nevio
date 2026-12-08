import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readSupabasePublicConfig } from "@/lib/env/parse";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readAccountSnapshot } from "@/features/profile/services/store";

export type SessionUser = {
  id: string;
  email: string;
  displayName: string;
};

export type SessionContext = {
  supabase: SupabaseClient;
  user: SessionUser;
};

function displayNameFromMetadata(metadata: unknown): string {
  if (!metadata || typeof metadata !== "object" || !("display_name" in metadata)) {
    return "";
  }
  const value = metadata.display_name;
  return typeof value === "string" ? value.trim().slice(0, 80) : "";
}

/** Read once per request: the app shell and the page share the same session. */
export const getSessionContext = cache(readSessionContext);

async function readSessionContext(): Promise<SessionContext | null> {
  if (!readSupabasePublicConfig(process.env)) {
    return null;
  }

  // The session is per request. Without this, a prefetch render reaches the auth
  // client's clock read and Next.js reports Date.now() during prerendering.
  await connection();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }

  return {
    supabase,
    user: {
      id: data.user.id,
      email: data.user.email ?? "",
      displayName: displayNameFromMetadata(data.user.user_metadata),
    },
  };
}

export async function isOnboarded(context: SessionContext): Promise<boolean> {
  const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  return Boolean(snapshot?.profile.onboardingCompletedAt);
}
