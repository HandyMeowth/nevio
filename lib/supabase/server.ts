import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { readSupabasePublicConfig, type EnvSource } from "@/lib/env/parse";

export async function createSupabaseServerClient(env: EnvSource = process.env) {
  const config = readSupabasePublicConfig(env);
  if (!config) {
    throw new Error("Supabase public settings are missing or invalid. Refusing to create a server client.");
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot always write cookies. Session refresh belongs with the auth sprint.
        }
      },
    },
  });
}
