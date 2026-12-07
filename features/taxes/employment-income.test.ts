import { describe, expect, it } from "vitest";
import { employmentIncome } from "@/features/taxes/employment-income";

describe("employmentIncome", () => {
  it("takes Social Security and the flat 2,000 EUR off a high salary, with no reduction", () => {
    expect(employmentIncome({ grossMinor: 6_000_000, socialMinor: 381_000, otherIncomeMinor: 0 })).toMatchObject({
      netMinor: 5_419_000,
      reductionMinor: 0,
      reductionLost: false,
      reducedNetMinor: 5_419_000,
    });
  });

  it("gives the full reduction on a low salary", () => {
    const result = employmentIncome({ grossMinor: 1_400_000, socialMinor: 90_000, otherIncomeMinor: 0 });
    expect(result.netMinor).toBe(1_110_000);
    expect(result.reductionMinor).toBe(730_200);
    expect(result.reducedNetMinor).toBe(379_800);
  });

  it("tapers the reduction in the first band", () => {
    // 16,000 EUR after contributions: 7,302 - 1.75 x 1,148 = 5,293.
    expect(employmentIncome({ grossMinor: 1_700_000, socialMinor: 100_000, otherIncomeMinor: 0 }).reductionMinor).toBe(529_300);
  });

  it("tapers the reduction in the second band", () => {
    // 18,000 EUR after contributions: 2,364.34 - 1.14 x 326.48 = 1,992.15.
    expect(employmentIncome({ grossMinor: 1_900_000, socialMinor: 100_000, otherIncomeMinor: 0 }).reductionMinor).toBe(199_215);
  });

  it("loses the reduction when the activity earns more than 6,500 EUR", () => {
    const result = employmentIncome({ grossMinor: 1_400_000, socialMinor: 90_000, otherIncomeMinor: 700_000 });
    expect(result).toMatchObject({ reductionMinor: 0, reductionLost: true, reducedNetMinor: 1_110_000 });
  });

  it("never goes below zero", () => {
    expect(employmentIncome({ grossMinor: 150_000, socialMinor: 10_000, otherIncomeMinor: 0 })).toMatchObject({
      otherExpensesMinor: 140_000,
      netMinor: 0,
      reductionMinor: 0,
      reducedNetMinor: 0,
    });
  });
});
