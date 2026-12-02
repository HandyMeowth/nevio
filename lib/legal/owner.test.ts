import { describe, expect, it } from "vitest";
import { legalOwnerReady } from "@/lib/legal/owner";

describe("legalOwnerReady", () => {
  const full = { name: "A", taxId: "B", address: "C", email: "d@example.com", dataRegion: "" };

  it("is ready when the four required fields are filled, with or without a region", () => {
    expect(legalOwnerReady(full)).toBe(true);
  });

  it("is not ready when one required field is empty or blank", () => {
    expect(legalOwnerReady({ ...full, taxId: "" })).toBe(false);
    expect(legalOwnerReady({ ...full, address: "   " })).toBe(false);
  });
});
