import { z } from "zod";

const publicPairSchema = z.object({
  url: z.url(),
  anonKey: z.string().min(20),
});

export type SupabasePublicState = "unconfigured" | "configured" | "invalid";

export type IntegrationStatus = {
  supabasePublic: SupabasePublicState;
  supabasePublicIssues: string[];
  serviceRoleConfigured: boolean;
  openAiConfigured: boolean;
  cronSecretConfigured: boolean;
};

export type EnvSource = Record<string, string | undefined>;

export type SupabasePublicConfig = {
  url: string;
  anonKey: string;
};

function trimmed(value: string | undefined): string {
  return value?.trim() ?? "";
}

function readPublicKey(env: EnvSource): string {
  return (
    trimmed(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) || trimmed(env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function readIntegrationStatus(env: EnvSource): IntegrationStatus {
  const url = trimmed(env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = readPublicKey(env);
  const issues: string[] = [];
  let supabasePublic: SupabasePublicState = "unconfigured";

  if (url || anonKey) {
    if (!url || !anonKey) {
      supabasePublic = "invalid";
      issues.push(
        "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY), or leave them empty.",
      );
    } else if (!publicPairSchema.safeParse({ url, anonKey }).success) {
      supabasePublic = "invalid";
      issues.push("Supabase public settings must be a valid URL and a key of at least 20 characters.");
    } else {
      supabasePublic = "configured";
    }
  }

  return {
    supabasePublic,
    supabasePublicIssues: issues,
    serviceRoleConfigured: trimmed(env.SUPABASE_SERVICE_ROLE_KEY).length > 0,
    openAiConfigured: trimmed(env.OPENAI_API_KEY).length > 0,
    cronSecretConfigured: trimmed(env.CRON_SECRET).length > 0,
  };
}

export function readCronSecret(env: EnvSource): string | null {
  const secret = trimmed(env.CRON_SECRET);
  return secret === "" ? null : secret;
}

export function readSupabasePublicConfig(env: EnvSource): SupabasePublicConfig | null {
  const status = readIntegrationStatus(env);
  if (status.supabasePublic !== "configured") {
    return null;
  }

  return {
    url: trimmed(env.NEXT_PUBLIC_SUPABASE_URL),
    anonKey: readPublicKey(env),
  };
}

export function readServiceRoleKey(env: EnvSource): string {
  const key = trimmed(env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set. Refusing to create an admin client.");
  }
  return key;
}
