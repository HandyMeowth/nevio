import { createBrowserClient } from "@supabase/ssr";
import { readSupabasePublicConfig, type EnvSource } from "@/lib/env/parse";

export function createSupabaseBrowserClient(env: EnvSource = process.env) {
  const config = readSupabasePublicConfig(env);
  if (!config) {
    throw new Error("Supabase public settings are missing or invalid. Refusing to create a browser client.");
  }

  return createBrowserClient(config.url, config.anonKey);
}
