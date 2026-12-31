import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { confirmationQuery, readConfirmation } from "@/features/news/token";

const now = new Date("2026-12-07T10:00:00Z");

function legacySignature(secret: string, email: string, locale: string, expires: number, profile?: { region: string; startYear: string; source: string }): string {
  const base = `newsletter:${email}:${locale}:${expires}`;
  const payload = profile ? `${base}:${profile.region}:${profile.startYear}:${profile.source}` : base;
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

describe("newsletter confirmation", () => {
  it("accepts its own link and nothing altered", () => {
    const query = confirmationQuery("secret", "ana@example.com", "es", now);
    expect(readConfirmation("secret", query, now)).toEqual({ email: "ana@example.com", locale: "es", region: null, startYear: null, source: "direct", edition: "fiscal" });
    const changed = new URLSearchParams(query);
    changed.set("e", "other@example.com");
    expect(readConfirmation("secret", changed, now)).toBeNull();
    expect(readConfirmation("other-secret", query, now)).toBeNull();
  });

  it("carries the region and the registration year through the signature", () => {
    const query = confirmationQuery("secret", "ana@example.com", "en", now, { region: "MD", startYear: "this-year", source: "twitter" });
    expect(readConfirmation("secret", query, now)).toEqual({ email: "ana@example.com", locale: "en", region: "MD", startYear: "this-year", source: "twitter", edition: "fiscal" });
    const changed = new URLSearchParams(query);
    changed.set("r", "CT");
    expect(readConfirmation("secret", changed, now)).toBeNull();
    changed.set("r", "MD");
    changed.set("y", "earlier");
    expect(readConfirmation("secret", changed, now)).toBeNull();
  });

  it("carries a city edition through the signature", () => {
    const query = confirmationQuery("secret", "ana@example.com", "en", now, { edition: "barcelona", source: "instagram" });
    expect(query.get("edition")).toBe("barcelona");
    expect(readConfirmation("secret", query, now)).toEqual({ email: "ana@example.com", locale: "en", region: null, startYear: null, source: "instagram", edition: "barcelona" });
    const changed = new URLSearchParams(query);
    changed.set("edition", "madrid");
    expect(readConfirmation("secret", changed, now)).toBeNull();
  });

  it("keeps links already sent without edition valid as fiscal", () => {
    const expires = Math.floor(now.getTime() / 1000) + 72 * 3600;
    const simple = new URLSearchParams({
      e: "ana@example.com",
      l: "es",
      x: String(expires),
      s: legacySignature("secret", "ana@example.com", "es", expires),
    });
    expect(readConfirmation("secret", simple, now)).toEqual({ email: "ana@example.com", locale: "es", region: null, startYear: null, source: "direct", edition: "fiscal" });
    const extended = new URLSearchParams({
      e: "ana@example.com",
      l: "en",
      x: String(expires),
      r: "MD",
      y: "this-year",
      u: "twitter",
      s: legacySignature("secret", "ana@example.com", "en", expires, { region: "MD", startYear: "this-year", source: "twitter" }),
    });
    expect(readConfirmation("secret", extended, now)).toEqual({ email: "ana@example.com", locale: "en", region: "MD", startYear: "this-year", source: "twitter", edition: "fiscal" });
  });

  it("expires after three days", () => {
    const query = confirmationQuery("secret", "ana@example.com", "en", now);
    expect(readConfirmation("secret", query, new Date("2026-12-10T09:59:00Z"))).not.toBeNull();
    expect(readConfirmation("secret", query, new Date("2026-12-10T10:01:00Z"))).toBeNull();
  });
});
