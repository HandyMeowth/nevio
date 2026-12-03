export type BaseChoice = {
  minimum: { baseMinor: number; monthlyMinor: number; yearlyMinor: number };
  maximum: { baseMinor: number; monthlyMinor: number; yearlyMinor: number };
  /** What the maximum base costs more than the minimum base. */
  extraMonthlyMinor: number;
  extraYearlyMinor: number;
};

/**
 * The cost of the two ends of the contribution range, over twelve months.
 * It compares what the estimate already holds. It does not say which base to choose.
 */
export function baseChoice(steps: {
  minimumBaseMinor: number;
  maximumBaseMinor: number;
  minimumContributionMinor: number;
  maximumContributionMinor: number;
}): BaseChoice | null {
  const values = [steps.minimumBaseMinor, steps.maximumBaseMinor, steps.minimumContributionMinor, steps.maximumContributionMinor];
  if (!values.every((value) => Number.isSafeInteger(value) && value >= 0) || steps.maximumContributionMinor < steps.minimumContributionMinor) {
    return null;
  }
  const yearlyMinimum = steps.minimumContributionMinor * 12;
  const yearlyMaximum = steps.maximumContributionMinor * 12;
  if (!Number.isSafeInteger(yearlyMaximum)) {
    return null;
  }
  return {
    minimum: { baseMinor: steps.minimumBaseMinor, monthlyMinor: steps.minimumContributionMinor, yearlyMinor: yearlyMinimum },
    maximum: { baseMinor: steps.maximumBaseMinor, monthlyMinor: steps.maximumContributionMinor, yearlyMinor: yearlyMaximum },
    extraMonthlyMinor: steps.maximumContributionMinor - steps.minimumContributionMinor,
    extraYearlyMinor: yearlyMaximum - yearlyMinimum,
  };
}
