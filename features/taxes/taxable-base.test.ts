import { describe, expect, it } from "vitest";
import { activityNetIncome, generalBaseMinor } from "@/features/taxes/taxable-base";

const year = { on: "2026-12-31", simplifiedModality: true };

describe("the net income of the activity", () => {
  it("takes the flat item at 10 % of what is left, as the 2026 rule says", () => {
    // 30.000 - 10.000 = 20.000, flat 2.000, net 18.000 €
    const result = activityNetIncome({ ...year, incomeMinor: 3_000_000, expensesMinor: 1_000_000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.income.beforeFlatMinor).toBe(2_000_000);
    expect(result.income.flatMinor).toBe(200_000);
    expect(result.income.netMinor).toBe(1_800_000);
    expect(result.income.flatCapped).toBe(false);
    expect(result.income.appliedRule?.value).toEqual({ percent: 10, yearlyCapMinor: 300_000 });
  });

  it("stops the flat item at the 3.000 € cap", () => {
    // 60.000 - 10.000 = 50.000; 10 % would be 5.000, the cap holds it at 3.000.
    const result = activityNetIncome({ ...year, incomeMinor: 6_000_000, expensesMinor: 1_000_000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.income.flatMinor).toBe(300_000);
    expect(result.income.flatCapped).toBe(true);
    expect(result.income.netMinor).toBe(4_700_000);
  });

  it("takes no flat item on a loss, and never deepens it", () => {
    const result = activityNetIncome({ ...year, incomeMinor: 1_000_000, expensesMinor: 1_500_000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.income.flatMinor).toBe(0);
    expect(result.income.netMinor).toBe(-500_000);
  });

  it("leaves the net income alone outside the simplified modality", () => {
    const result = activityNetIncome({
      on: "2026-12-31",
      simplifiedModality: false,
      incomeMinor: 3_000_000,
      expensesMinor: 1_000_000,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.income.flatMinor).toBe(0);
    expect(result.income.netMinor).toBe(2_000_000);
    expect(result.income.appliedRule).toBeNull();
  });

  it("refuses a year whose rule has been superseded rather than guessing", () => {
    // The 2025 rule, at 5 % and 2.000 €, was superseded by Real Decreto-ley 43/2026.
    const result = activityNetIncome({ ...year, on: "2025-12-31", incomeMinor: 3_000_000, expensesMinor: 1_000_000 });
    expect(result.ok).toBe(false);
  });

  it("rounds the flat item half up to the cent", () => {
    // 1.000,05 of net income: 10 % is 100,005, which rounds to 100,01 €.
    const result = activityNetIncome({ ...year, incomeMinor: 100_005, expensesMinor: 0 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.income.flatMinor).toBe(10_001);
  });
});

describe("the general base", () => {
  it("adds employment income to the activity result", () => {
    expect(generalBaseMinor({ activityNetMinor: 1_800_000, employmentNetMinor: 1_200_000 })).toBe(
      3_000_000,
    );
  });

  it("takes pension contributions off the base", () => {
    expect(
      generalBaseMinor({ activityNetMinor: 3_000_000, pensionContributionsMinor: 150_000 }),
    ).toBe(2_850_000);
  });

  it("never goes below zero", () => {
    expect(
      generalBaseMinor({ activityNetMinor: 100_000, pensionContributionsMinor: 500_000 }),
    ).toBe(0);
    expect(generalBaseMinor({ activityNetMinor: -500_000 })).toBe(0);
  });
});
