import { describe, expect, it } from "vitest";
import { employmentDeductionMinor, filingObligation, salariedReturn } from "@/features/taxes/salaried-return";

const base = { community: "MD" as const, socialMinor: 0, withheldMinor: 0, secondPayersMinor: 0, birthYear: 1990, children: 0, childrenUnderThree: 0, childrenShared: true };

describe("employmentDeductionMinor", () => {
  it("gives 590.89 EUR up to the 2026 minimum wage", () => {
    expect(employmentDeductionMinor(1_709_400, 0, 1_000_000)).toBe(59_089);
  });
  it("falls by 0.2 per euro above it", () => {
    expect(employmentDeductionMinor(1_809_400, 0, 1_000_000)).toBe(59_089 - 20_000);
  });
  it("stops at 20,048.45 EUR and with other income above 6,500 EUR", () => {
    expect(employmentDeductionMinor(2_004_845, 0, 1_000_000)).toBe(0);
    expect(employmentDeductionMinor(1_500_000, 650_001, 1_000_000)).toBe(0);
  });
  it("never exceeds the tax", () => {
    expect(employmentDeductionMinor(1_600_000, 0, 12_345)).toBe(12_345);
  });
});

describe("filingObligation", () => {
  it("uses 22,000 EUR with one payer and 15,876 EUR when the others paid over 1,500 EUR", () => {
    expect(filingObligation(2_100_000, 0)).toEqual({ mustFile: false, limitMinor: 2_200_000 });
    expect(filingObligation(2_100_000, 150_000).mustFile).toBe(false);
    expect(filingObligation(2_100_000, 150_001)).toEqual({ mustFile: true, limitMinor: 1_587_600 });
  });
});

describe("salariedReturn", () => {
  it("leaves the minimum wage without tax", () => {
    const result = salariedReturn({ ...base, grossMinor: 1_709_400, socialMinor: 110_000, withheldMinor: 30_000 });
    expect(result.taxMinor).toBe(0);
    expect(result.resultMinor).toBe(-30_000);
  });
  it("gives back over-withheld tax and grows with the salary", () => {
    const low = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000, withheldMinor: 500_000 });
    const high = salariedReturn({ ...base, grossMinor: 4_000_000, socialMinor: 260_000, withheldMinor: 500_000 });
    expect(low.deductionMinor).toBe(0);
    expect(low.taxMinor).toBeGreaterThan(0);
    expect(high.taxMinor).toBeGreaterThan(low.taxMinor);
    expect(low.resultMinor).toBe(low.taxMinor - 500_000);
  });
  it("lowers the tax with children and age", () => {
    const alone = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000 });
    const parent = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000, children: 2, childrenUnderThree: 1 });
    const older = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000, birthYear: 1955 });
    expect(parent.taxMinor).toBeLessThan(alone.taxMinor);
    expect(older.taxMinor).toBeLessThan(alone.taxMinor);
  });
});

describe("credits and the joint return", () => {
  it("takes the regional credit off, never below zero, and pays the family credit beyond the tax", () => {
    const plain = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000 });
    const regional = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000, credits: { regionalMinor: 30_000 } });
    expect(regional.taxMinor).toBe(plain.taxMinor - 30_000);
    const family = salariedReturn({ ...base, grossMinor: 1_200_000, socialMinor: 78_000, credits: { familyMinor: 120_000 } });
    expect(family.taxMinor).toBeLessThan(0);
  });
  it("favours the joint return when the spouse has no income", () => {
    const result = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000, withheldMinor: 450_000, spouse: { grossMinor: 0, socialMinor: 0, withheldMinor: 0 } });
    expect(result.joint?.better).toBe("joint");
    expect(result.joint && result.joint.jointResultMinor).toBeLessThan(result.joint?.individualResultMinor ?? 0);
  });
  it("favours two individual returns with two similar salaries", () => {
    const result = salariedReturn({ ...base, grossMinor: 3_000_000, socialMinor: 195_000, withheldMinor: 450_000, spouse: { grossMinor: 3_000_000, socialMinor: 195_000, withheldMinor: 450_000 } });
    expect(result.joint?.better).toBe("individual");
  });
});
