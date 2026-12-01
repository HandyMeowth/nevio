import "server-only";

import { createClient } from "@supabase/supabase-js";
import { readSupabasePublicConfig, type EnvSource } from "@/lib/env/parse";
import { getServiceRoleKey } from "@/lib/env/server";

export function createSupabaseAdminClient(env: EnvSource = process.env) {
  const config = readSupabasePublicConfig(env);
  if (!config) {
    throw new Error("Supabase public settings are missing or invalid. Refusing to create an admin client.");
  }

  return createClient(config.url, getServiceRoleKey(env), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
