import { describe, expect, it } from "vitest";
import { daysLeftInYear, simulateYearEnd, yearEndLimits, type YearEndBase } from "@/features/savings/year-end";

const base: YearEndBase = { year: 2026, community: "MD", incomeMinor: 4_000_000, expensesMinor: 600_000, simplifiedModality: true };

describe("simulateYearEnd", () => {
  it("changes nothing when nothing is chosen", () => {
    const result = simulateYearEnd(base, { expenseMinor: 0, pensionMinor: 0 });
    expect(result?.savingMinor).toBe(0);
    expect(result?.beforeMinor).toBeGreaterThan(0);
  });

  it("an expense saves less than it costs, and more than nothing", () => {
    const result = simulateYearEnd(base, { expenseMinor: 100_000, pensionMinor: 0 })!;
    expect(result.savingMinor).toBeGreaterThan(10_000);
    expect(result.savingMinor).toBeLessThan(50_000);
    expect(result.pensionSavingMinor).toBe(0);
  });

  it("splits the saving between the two choices", () => {
    const result = simulateYearEnd(base, { expenseMinor: 100_000, pensionMinor: 150_000 })!;
    expect(result.expenseSavingMinor + result.pensionSavingMinor).toBe(result.savingMinor);
    expect(result.deductiblePensionMinor).toBe(150_000);
  });

  it("caps the pension deduction at the legal limit", () => {
    const result = simulateYearEnd(base, { expenseMinor: 0, pensionMinor: 900_000 })!;
    expect(result.deductiblePensionMinor).toBe(yearEndLimits.pensionMaxMinor);
  });

  it("saves nothing when there is no tax to lower", () => {
    const result = simulateYearEnd({ ...base, incomeMinor: 500_000, expensesMinor: 400_000 }, { expenseMinor: 50_000, pensionMinor: 0 })!;
    expect(result.savingMinor).toBe(0);
  });
});

describe("daysLeftInYear", () => {
  it("counts 31 December itself", () => {
    expect(daysLeftInYear("2026-12-10")).toBe(22);
    expect(daysLeftInYear("2026-12-31")).toBe(1);
  });
});
