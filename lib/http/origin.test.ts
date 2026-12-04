import { afterEach, describe, expect, it, vi } from "vitest";
import { siteUrl } from "@/lib/site";

vi.mock("server-only", () => ({}));

const headerStore = new Map<string, string>();
vi.mock("next/headers", () => ({
  headers: async () => ({
    get: (name: string) => headerStore.get(name) ?? null,
  }),
}));

describe("authRedirectOrigin", () => {
  afterEach(() => {
    headerStore.clear();
    vi.unstubAllEnvs();
  });

  it("uses the public site when production receives a loopback origin, and keeps every other origin", async () => {
    const { authRedirectOrigin } = await import("@/lib/http/origin");

    vi.stubEnv("NODE_ENV", "production");
    headerStore.set("host", "localhost:3000");
    headerStore.set("x-forwarded-proto", "http");
    expect(await authRedirectOrigin()).toBe(siteUrl);

    headerStore.set("host", "127.0.0.1:3000");
    expect(await authRedirectOrigin()).toBe(siteUrl);

    vi.stubEnv("NODE_ENV", "development");
    headerStore.set("host", "localhost:3000");
    expect(await authRedirectOrigin()).toBe("http://localhost:3000");

    vi.stubEnv("NODE_ENV", "production");
    headerStore.set("x-forwarded-host", "nevio.stackedge.ai");
    headerStore.set("x-forwarded-proto", "https");
    expect(await authRedirectOrigin()).toBe("https://nevio.stackedge.ai");
  });
});
