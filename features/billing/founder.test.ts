import { describe, expect, it } from "vitest";
import { founderPlacesLeft, founderPriceMinor } from "@/features/billing/founder";
import { monthlyPriceMinor, yearlyPriceMinor } from "@/features/billing/plan";

describe("founder offer", () => {
  it("halves both prices", () => {
    expect(founderPriceMinor(monthlyPriceMinor)).toBe(495);
    expect(founderPriceMinor(yearlyPriceMinor)).toBe(4950);
  });

  it("counts the places left and closes when none are left", () => {
    expect(founderPlacesLeft({ active: true, max_redemptions: 50, times_redeemed: 13 })).toEqual({ left: 37, total: 50 });
    expect(founderPlacesLeft({ active: true, max_redemptions: 50, times_redeemed: 50 })).toBeNull();
    expect(founderPlacesLeft({ active: false, max_redemptions: 50, times_redeemed: 0 })).toBeNull();
  });
});
