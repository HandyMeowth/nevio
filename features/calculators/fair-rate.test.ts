import { describe, expect, it } from "vitest";
import { fairRate, type FairRateInput } from "@/features/calculators/fair-rate";

const input: FairRateInput = { targetNetMonthlyMinor: 250_000, monthlyExpensesMinor: 30_000, community: "MD", billableHoursPerWeek: 25, weeksOff: 6, calculatedOn: "2026-12-10" };

describe("fairRate", () => {
  it("leaves at least the amount asked for, and the split adds up", () => {
    const result = fairRate(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { split, yearlyRevenueMinor, hourlyMinor, billableHours } = result.rate;
    expect(split.netMinor).toBeGreaterThanOrEqual(250_000 * 12);
    expect(split.netMinor).toBeLessThan(250_000 * 12 + 20_000);
    expect(split.netMinor + split.incomeTaxMinor + split.contributionMinor + split.expensesMinor).toBe(yearlyRevenueMinor);
    expect(billableHours).toBe(25 * 46);
    expect(hourlyMinor * billableHours).toBeGreaterThanOrEqual(yearlyRevenueMinor);
    expect(split.contributionMinor).toBeGreaterThan(200_000);
    expect(split.incomeTaxMinor).toBeGreaterThan(300_000);
  });

  it("asks for more when you want more or invoice fewer hours", () => {
    const base = fairRate(input);
    const more = fairRate({ ...input, targetNetMonthlyMinor: 350_000 });
    const fewer = fairRate({ ...input, billableHoursPerWeek: 15 });
    if (!base.ok || !more.ok || !fewer.ok) throw new Error("expected a rate");
    expect(more.rate.hourlyMinor).toBeGreaterThan(base.rate.hourlyMinor);
    expect(fewer.rate.hourlyMinor).toBeGreaterThan(base.rate.hourlyMinor);
    expect(fewer.rate.yearlyRevenueMinor).toBe(base.rate.yearlyRevenueMinor);
  });

  it("refuses what it cannot work out", () => {
    expect(fairRate({ ...input, targetNetMonthlyMinor: 0 })).toEqual({ ok: false, reason: "input" });
    expect(fairRate({ ...input, weeksOff: 52 })).toEqual({ ok: false, reason: "input" });
    expect(fairRate({ ...input, targetNetMonthlyMinor: 90_000_000 })).toEqual({ ok: false, reason: "tooHigh" });
  });
});
