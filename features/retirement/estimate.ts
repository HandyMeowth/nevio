import { contributionOfBase } from "@/features/social-security/reta";
import { pensionPlanLimits2026, type PensionPlanLimitsValue } from "@/features/taxes/rules/es/pension-plan-limits";
import { retirementPension2026, type RetirementPensionValue } from "@/features/taxes/rules/es/retirement-pension";

/** Share of the base reguladora for a number of contributed months, in hundredths of a percent. Zero below 15 years. */
export function pensionPercentHundredths(months: number, rule: RetirementPensionValue = retirementPension2026.value): number {
  if (!Number.isFinite(months) || months < rule.minimumMonths) {
    return 0;
  }
  const extra = Math.floor(months) - rule.minimumMonths;
  const first = Math.min(extra, rule.firstStepMonths) * rule.firstStepHundredths;
  const later = Math.max(0, extra - rule.firstStepMonths) * rule.laterHundredths;
  return Math.min(10_000, rule.basePercentHundredths + first + later);
}

export type PensionProjection = {
  /** Age at ordinary retirement, in months. */
  retirementAgeMonths: number;
  contributedMonths: number;
  regulatoryBaseMinor: number;
  percentHundredths: number;
  /** Paid 14 times a year, in today's euros. */
  monthlyPensionMinor: number;
  capped: boolean;
  /** Fewer than 15 years at retirement: no contributory pension. */
  noRight: boolean;
};

/**
 * The public pension if the person keeps the same monthly base until the ordinary retirement age,
 * with the 2026 rules and in today's euros. A projection, never a promise: the rule lists every
 * assumption it makes.
 */
export function projectPension(
  input: { ageMonths: number; contributedMonths: number; monthlyBaseMinor: number },
  rule: RetirementPensionValue = retirementPension2026.value,
): PensionProjection {
  const age = Math.max(0, Math.floor(input.ageMonths));
  const sofar = Math.max(0, Math.floor(input.contributedMonths));
  const atEarly = sofar + Math.max(0, rule.earlyAgeMonths - age);
  const retirementAgeMonths = Math.max(age, atEarly >= rule.earlyAgeContributedMonths ? rule.earlyAgeMonths : rule.ordinaryAgeMonths);
  const contributedMonths = sofar + Math.max(0, retirementAgeMonths - age);
  const regulatoryBaseMinor = Math.round((input.monthlyBaseMinor * rule.regulatoryMonths) / rule.regulatoryDivisor);
  const percentHundredths = pensionPercentHundredths(contributedMonths, rule);
  const raw = Math.round((regulatoryBaseMinor * percentHundredths) / 10_000);
  const capped = raw > rule.maximumPensionMinor;
  return {
    retirementAgeMonths,
    contributedMonths,
    regulatoryBaseMinor,
    percentHundredths,
    monthlyPensionMinor: capped ? rule.maximumPensionMinor : raw,
    capped,
    noRight: percentHundredths === 0,
  };
}

/** The monthly RETA contribution for a base, at the 2026 total rate. */
export function monthlyContributionMinor(baseMinor: number, rateHundredths: number): number {
  return contributionOfBase(baseMinor, rateHundredths) ?? 0;
}

/**
 * How much of a year's pension-plan contributions reduces the income tax base: up to 1.500 EUR in
 * any plan plus 4.250 EUR in a self-employed plan (PPES), never more than 30% of the net income.
 */
export function deductibleContributionMinor(
  input: { individualMinor: number; ppesMinor: number; netIncomeMinor: number },
  rule: PensionPlanLimitsValue = pensionPlanLimits2026.value,
): number {
  const individual = Math.max(0, input.individualMinor);
  const ppes = Math.max(0, input.ppesMinor);
  // The 1.500 EUR can be used by either plan; the extra 4.250 EUR only by the PPES.
  const byPlan = Math.min(individual + ppes, rule.generalLimitMinor + Math.min(ppes, rule.selfEmployedExtraMinor));
  const byIncome = Math.floor((Math.max(0, input.netIncomeMinor) * rule.incomeSharePercent) / 100);
  return Math.min(byPlan, byIncome);
}
