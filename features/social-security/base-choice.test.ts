import { describe, expect, it } from "vitest";
import { baseChoice } from "@/features/social-security/base-choice";

describe("baseChoice", () => {
  it("compares the two ends of the range over twelve months", () => {
    const choice = baseChoice({ minimumBaseMinor: 95_098, maximumBaseMinor: 170_000, minimumContributionMinor: 30_265, maximumContributionMinor: 53_550 });
    expect(choice).toEqual({
      minimum: { baseMinor: 95_098, monthlyMinor: 30_265, yearlyMinor: 363_180 },
      maximum: { baseMinor: 170_000, monthlyMinor: 53_550, yearlyMinor: 642_600 },
      extraMonthlyMinor: 23_285,
      extraYearlyMinor: 279_420,
    });
  });

  it("gives nothing when the range is not usable", () => {
    expect(baseChoice({ minimumBaseMinor: 1, maximumBaseMinor: 1, minimumContributionMinor: 10, maximumContributionMinor: 5 })).toBeNull();
    expect(baseChoice({ minimumBaseMinor: -1, maximumBaseMinor: 1, minimumContributionMinor: 1, maximumContributionMinor: 5 })).toBeNull();
  });
});
