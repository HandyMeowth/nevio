import { describe, expect, it } from "vitest";
import { readCronSecret, readIntegrationStatus, readServiceRoleKey, readSupabasePublicConfig } from "@/lib/env/parse";

const validUrl = "https://example.supabase.co";
const validKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";

describe("readIntegrationStatus", () => {
  it("treats an empty environment as unconfigured", () => {
    expect(readIntegrationStatus({})).toEqual({
      supabasePublic: "unconfigured",
      supabasePublicIssues: [],
      serviceRoleConfigured: false,
      openAiConfigured: false,
      cronSecretConfigured: false,
    });
  });

  it("accepts a complete public pair without returning secrets", () => {
    const status = readIntegrationStatus({
      NEXT_PUBLIC_SUPABASE_URL: validUrl,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: validKey,
      SUPABASE_SERVICE_ROLE_KEY: "service-role-secret-value",
      OPENAI_API_KEY: "sk-secret-value",
      CRON_SECRET: "cron-secret-value",
    });

    expect(status.supabasePublic).toBe("configured");
    expect(status.serviceRoleConfigured).toBe(true);
    expect(status.openAiConfigured).toBe(true);
    expect(status.cronSecretConfigured).toBe(true);
    expect(readCronSecret({ CRON_SECRET: "  cron-secret-value  " })).toBe("cron-secret-value");
    expect(readCronSecret({})).toBeNull();
    expect(JSON.stringify(status)).not.toContain("service-role-secret-value");
    expect(JSON.stringify(status)).not.toContain("sk-secret-value");
    expect(JSON.stringify(status)).not.toContain("cron-secret-value");
    expect(JSON.stringify(status)).not.toContain(validKey);
  });

  it("rejects a partial or invalid public pair", () => {
    expect(readIntegrationStatus({ NEXT_PUBLIC_SUPABASE_URL: validUrl }).supabasePublic).toBe("invalid");
    expect(
      readIntegrationStatus({
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: validKey,
      }).supabasePublic,
    ).toBe("invalid");
    expect(readSupabasePublicConfig({ NEXT_PUBLIC_SUPABASE_URL: validUrl })).toBeNull();
  });

  it("accepts the publishable key name from Supabase Connect", () => {
    expect(
      readSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: validUrl,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: validKey,
      }),
    ).toEqual({ url: validUrl, anonKey: validKey });
  });

  it("returns the public config only when the pair is valid", () => {
    expect(
      readSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: `  ${validUrl}  `,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: validKey,
      }),
    ).toEqual({ url: validUrl, anonKey: validKey });
  });

  it("refuses an admin client when the service role key is missing", () => {
    expect(() => readServiceRoleKey({})).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });
});
