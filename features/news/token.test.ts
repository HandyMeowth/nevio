import { describe, expect, it } from "vitest";
import { confirmationQuery, readConfirmation } from "@/features/news/token";

const now = new Date("2026-12-07T10:00:00Z");

describe("newsletter confirmation", () => {
  it("accepts its own link and nothing altered", () => {
    const query = confirmationQuery("secret", "ana@example.com", "es", now);
    expect(readConfirmation("secret", query, now)).toEqual({ email: "ana@example.com", locale: "es", region: null, startYear: null, source: "direct" });
    const changed = new URLSearchParams(query);
    changed.set("e", "other@example.com");
    expect(readConfirmation("secret", changed, now)).toBeNull();
    expect(readConfirmation("other-secret", query, now)).toBeNull();
  });

  it("carries the region and the registration year through the signature", () => {
    const query = confirmationQuery("secret", "ana@example.com", "en", now, { region: "MD", startYear: "this-year", source: "twitter" });
    expect(readConfirmation("secret", query, now)).toEqual({ email: "ana@example.com", locale: "en", region: "MD", startYear: "this-year", source: "twitter" });
    const changed = new URLSearchParams(query);
    changed.set("r", "CT");
    expect(readConfirmation("secret", changed, now)).toBeNull();
    changed.set("r", "MD");
    changed.set("y", "earlier");
    expect(readConfirmation("secret", changed, now)).toBeNull();
  });

  it("expires after three days", () => {
    const query = confirmationQuery("secret", "ana@example.com", "en", now);
    expect(readConfirmation("secret", query, new Date("2026-12-10T09:59:00Z"))).not.toBeNull();
    expect(readConfirmation("secret", query, new Date("2026-12-10T10:01:00Z"))).toBeNull();
  });
});
