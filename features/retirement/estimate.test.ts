import { describe, expect, it } from "vitest";
import { deductibleContributionMinor, pensionPercentHundredths, projectPension } from "@/features/retirement/estimate";

describe("pensionPercentHundredths", () => {
  it("follows the 2026 scale: 50% at 15 years, 100% at 36 years and 6 months", () => {
    expect(pensionPercentHundredths(179)).toBe(0);
    expect(pensionPercentHundredths(180)).toBe(5_000);
    expect(pensionPercentHundredths(180 + 49)).toBe(5_000 + 49 * 21);
    // 15 years + 49 months + 209 months = 438 months = 36 years and 6 months.
    expect(pensionPercentHundredths(438)).toBe(10_000);
    expect(pensionPercentHundredths(600)).toBe(10_000);
  });
});

describe("projectPension", () => {
  it("keeps the base until the ordinary age and caps at the maximum pension", () => {
    // 35 years old, 10 years contributed: 30 more years to 65 gives 40 years, so 65 applies.
    const steady = projectPension({ ageMonths: 35 * 12, contributedMonths: 120, monthlyBaseMinor: 100_000 });
    expect(steady.retirementAgeMonths).toBe(780);
    expect(steady.contributedMonths).toBe(480);
    expect(steady.regulatoryBaseMinor).toBe(85_714);
    expect(steady.percentHundredths).toBe(10_000);
    expect(steady.monthlyPensionMinor).toBe(85_714);
    const top = projectPension({ ageMonths: 35 * 12, contributedMonths: 120, monthlyBaseMinor: 510_120 });
    expect(top.capped).toBe(true);
    expect(top.monthlyPensionMinor).toBe(335_960);
  });

  it("waits to 66 years and 10 months when 38 years and 3 months are out of reach", () => {
    const late = projectPension({ ageMonths: 50 * 12, contributedMonths: 0, monthlyBaseMinor: 100_000 });
    expect(late.retirementAgeMonths).toBe(802);
    expect(late.contributedMonths).toBe(202);
    expect(late.noRight).toBe(false);
  });

  it("gives no pension under 15 years", () => {
    expect(projectPension({ ageMonths: 60 * 12, contributedMonths: 0, monthlyBaseMinor: 100_000 }).noRight).toBe(true);
  });
});

describe("deductibleContributionMinor", () => {
  it("adds 4.250 EUR for a PPES on top of the general 1.500 EUR", () => {
    expect(deductibleContributionMinor({ individualMinor: 150_000, ppesMinor: 425_000, netIncomeMinor: 5_000_000 })).toBe(575_000);
    expect(deductibleContributionMinor({ individualMinor: 400_000, ppesMinor: 0, netIncomeMinor: 5_000_000 })).toBe(150_000);
    expect(deductibleContributionMinor({ individualMinor: 0, ppesMinor: 575_000, netIncomeMinor: 5_000_000 })).toBe(575_000);
  });

  it("never goes past 30% of the net income", () => {
    expect(deductibleContributionMinor({ individualMinor: 150_000, ppesMinor: 425_000, netIncomeMinor: 1_000_000 })).toBe(300_000);
  });
});
