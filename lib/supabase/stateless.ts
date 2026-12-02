import "server-only";

import { createClient } from "@supabase/supabase-js";
import { readSupabasePublicConfig, type EnvSource } from "@/lib/env/parse";

export function createSupabaseStatelessClient(env: EnvSource = process.env) {
  const config = readSupabasePublicConfig(env);
  if (!config) {
    throw new Error("Supabase public settings are missing or invalid. Refusing to create a client.");
  }

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
