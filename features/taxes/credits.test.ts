import { describe, expect, it } from "vitest";
import { applyCredits, donationCreditMinor } from "@/features/taxes/credits";

describe("donationCreditMinor", () => {
  it("gives 80% on the first 250 EUR and 40% on the rest", () => {
    // 1,000 EUR: 200 + 300.
    expect(donationCreditMinor(100_000, false, 3_000_000)).toBe(50_000);
  });
  it("gives 45% on the rest for a recurring gift", () => {
    expect(donationCreditMinor(100_000, true, 3_000_000)).toBe(53_750);
  });
  it("counts gifts up to 10% of the base", () => {
    // Base 5,000: 500 counted, 200 + 100.
    expect(donationCreditMinor(100_000, false, 500_000)).toBe(30_000);
  });
});

describe("applyCredits", () => {
  it("stops donations and regional credits at a zero tax and pays family credits beyond it", () => {
    expect(applyCredits(30_000, 3_000_000, { donationsMinor: 100_000, regionalMinor: 20_000, familyMinor: 120_000 })).toEqual({
      donationsMinor: 30_000,
      regionalMinor: 0,
      familyMinor: 120_000,
      totalMinor: 150_000,
    });
  });
  it("applies nothing when nothing is stated", () => {
    expect(applyCredits(500_000, 3_000_000, undefined).totalMinor).toBe(0);
  });
});
