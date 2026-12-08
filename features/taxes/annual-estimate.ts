import type { CommunityId } from "@/features/taxes/communities";
import { employmentDeductionMinor } from "@/features/taxes/salaried-return";
import { employmentDeduction2026 } from "@/features/taxes/rules/es/salaried-return";
import { fullQuotaMinor, savingsQuotaMinor, unusedAllowanceMinor } from "@/features/taxes/irpf-quota";
import { savingsScale2026 } from "@/features/taxes/rules/es/savings-scale";
import type { AppliedRule } from "@/features/taxes/modelo130";
import { personalAllowanceMinor, type Household } from "@/features/taxes/personal-allowance";
import { allowance2026, stateAllowance2026 } from "@/features/taxes/rules/es/irpf-allowances";
import { communityScale2026 } from "@/features/taxes/rules/es/irpf-community-scales";
import { irpfStateScale2026 } from "@/features/taxes/rules/es/irpf-scales";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";
import { applyCredits, type AppliedCredits, type CreditsInput } from "@/features/taxes/credits";
import { taxCredits2026 } from "@/features/taxes/rules/es/tax-credits";
import { activityNetIncome, generalBaseMinor, type ActivityNetIncome } from "@/features/taxes/taxable-base";

export type AnnualEstimateInput = {
  community: CommunityId;
  /** Last day of the fiscal year the estimate covers. */
  on: string;
  activity: {
    incomeMinor: number;
    expensesMinor: number;
    simplifiedModality: boolean;
  };
  household?: Household;
  /** Net employment income for the year, from the payer's withholding certificate. */
  employmentNetMinor?: number;
  /** Gross employment income (íntegros del trabajo), which the low-income deduction reads. */
  employmentGrossMinor?: number;
  pensionContributionsMinor?: number;
  /** Base liquidable del ahorro: interest, dividends and capital gains. */
  savingsBaseMinor?: number;
  /** Income tax already withheld by clients and employers. */
  withholdingsMinor: number;
  /** Quarterly Modelo 130 instalments already paid. */
  instalmentsMinor: number;
  /** Net rental income, after expenses and the housing reduction. */
  rentalNetMinor?: number;
  /** The tax credits the person says they meet. */
  credits?: CreditsInput;
};

export type AnnualEstimate = {
  kind: "estimate";
  currency: "EUR";
  jurisdiction: "ES";
  community: CommunityId;
  calculatedOn: string;
  activity: ActivityNetIncome;
  baseMinor: number;
  /** The community's mínimo personal y familiar, which the community half uses. */
  allowanceMinor: number;
  /** The state's own mínimo, which the state half uses wherever the taxpayer lives. */
  stateAllowanceMinor: number;
  quota: { stateMinor: number; communityMinor: number; totalMinor: number };
  /** Base liquidable del ahorro and what it is taxed, on its own scale. */
  savingsBaseMinor: number;
  savingsQuota: { stateMinor: number; communityMinor: number; totalMinor: number };
  /** Both bases together, before the tax credits. */
  totalQuotaMinor: number;
  /** The tax credits taken off the tax. */
  credits: AppliedCredits;
  /** Deducción por obtención de rendimientos del trabajo (D.A. 61ª), 0 when it does not apply. */
  employmentDeductionMinor: number;
  /** Positive is left to pay, negative is a refund. */
  balanceMinor: number;
  refund: boolean;
  rules: AppliedRule[];
  sources: RuleSource[];
  assumptions: string[];
  missing: string[];
};

export type AnnualEstimateResult =
  | { ok: true; estimate: AnnualEstimate }
  | { ok: false; message: string };

export const annualEstimateUnavailableMessage =
  "The rules for that year are not available, so NEVIO does not estimate it.";

function applied(rule: TaxRule<unknown>): AppliedRule {
  return {
    id: rule.id,
    version: rule.version,
    status: rule.status,
    pendingLegalBasis: rule.pendingLegalBasis ?? null,
    sources: [...rule.sources],
  };
}

/** A rule only applies inside the window it declares; outside it, NEVIO refuses rather than guesses. */
function covers(rule: TaxRule<unknown>, on: string): boolean {
  if (rule.status === "draft" || rule.status === "superseded") {
    return false;
  }
  return rule.validFrom <= on && (rule.validTo === null || on <= rule.validTo);
}

/**
 * The yearly income tax, estimated end to end: the activity's net income, the general base, the
 * allowance, both halves of the quota, and what is left once the withholdings and the quarterly
 * instalments are counted.
 *
 * Every figure comes from a versioned rule, and the estimate carries the rules it applied so a
 * reader can check it against the law. It covers the general base only: interest, dividends and
 * capital gains belong to the savings base, which has its own scale and is not here.
 */
export function estimateAnnualIrpf(input: AnnualEstimateInput): AnnualEstimateResult {
  const stateScale = irpfStateScale2026;
  const communityScale = communityScale2026(input.community);
  const allowanceRule = allowance2026(input.community);
  for (const rule of [stateScale, communityScale, allowanceRule]) {
    if (!covers(rule, input.on)) {
      return { ok: false, message: annualEstimateUnavailableMessage };
    }
  }

  const activity = activityNetIncome({ ...input.activity, on: input.on });
  if (!activity.ok) {
    return { ok: false, message: activity.message };
  }

  const baseMinor = generalBaseMinor({
    activityNetMinor: activity.income.netMinor,
    employmentNetMinor: input.employmentNetMinor,
    pensionContributionsMinor: input.pensionContributionsMinor,
    rentalNetMinor: input.rentalNetMinor,
  });
  const household = input.household ?? {};
  // The community's own amounts apply to its half only; the state half keeps the state amounts.
  const stateAllowanceMinor = personalAllowanceMinor(stateAllowance2026.value, household);
  const allowanceMinor = personalAllowanceMinor(allowanceRule.value, household);
  const quota = fullQuotaMinor({
    stateScale: stateScale.value,
    communityScale: communityScale.value,
    baseMinor,
    stateAllowanceMinor,
    communityAllowanceMinor: allowanceMinor,
  });
  // The allowance the general base could not absorb comes down to the savings base, which is why
  // a small activity plus some dividends often owes nothing at all.
  const savingsBaseMinor = Math.max(0, input.savingsBaseMinor ?? 0);
  const savingsQuota = savingsQuotaMinor({
    scale: savingsScale2026.value,
    baseMinor: savingsBaseMinor,
    stateUnusedAllowanceMinor: unusedAllowanceMinor(stateAllowanceMinor, baseMinor),
    communityUnusedAllowanceMinor: unusedAllowanceMinor(allowanceMinor, baseMinor),
  });
  const totalQuotaMinor = quota.totalMinor + savingsQuota.totalMinor;
  const credits = applyCredits(totalQuotaMinor, baseMinor + savingsBaseMinor, input.credits);
  // The deduction for low employment income: capped by the share of the general tax that the
  // employment income carries, and never below a zero tax.
  const employmentInBase = Math.max(0, input.employmentNetMinor ?? 0);
  const otherIncomeMinor = Math.max(0, activity.income.netMinor) + Math.max(0, input.rentalNetMinor ?? 0) + savingsBaseMinor;
  const employmentShareMinor = baseMinor > 0 ? Math.round((quota.totalMinor * Math.min(employmentInBase, baseMinor)) / baseMinor) : 0;
  const employmentDeduction =
    input.employmentGrossMinor !== undefined
      ? Math.min(employmentDeductionMinor(input.employmentGrossMinor, otherIncomeMinor, employmentShareMinor), Math.max(0, totalQuotaMinor - credits.totalMinor))
      : 0;
  const balanceMinor = totalQuotaMinor - credits.totalMinor - employmentDeduction - input.withholdingsMinor - input.instalmentsMinor;

  const rules = [stateScale, communityScale, allowanceRule].map(applied);
  if (credits.totalMinor > 0) {
    rules.push(applied(taxCredits2026));
  }
  if (employmentDeduction > 0) {
    rules.push(applied(employmentDeduction2026));
  }
  if (savingsBaseMinor > 0) {
    rules.push(applied(savingsScale2026));
  }
  if (activity.income.appliedRule) {
    rules.push(applied(activity.income.appliedRule));
  }
  const sources = rules.flatMap((rule) => rule.sources);

  // What the reader needs to judge the figure, not where each rule came from. The provenance of
  // every scale and amount travels in `rules`, with its sources, for the rule catalogue to show.
  const assumptions = [
    "The savings base counts only what you entered: NEVIO does not read interest, dividends or capital gains from your bank, and it knows nothing you did not tell it.",
    credits.totalMinor > 0
      ? "It applies only the tax credits you entered: check each one meets its conditions."
      : "It applies no tax credits: neither the state ones nor those your community grants.",
    "It assumes you file on your own rather than jointly with a spouse.",
    "The personal allowance is your community's for the regional half of the tax and the state's for the state half, which is how the law splits them.",
  ];
  if ((household.descendants ?? []).length > 0) {
    assumptions.push(
      "A child counts in full only when the other parent does not claim the same child. Say so for each child, or the estimate counts them twice over the two returns.",
    );
  }
  if (activity.income.appliedRule) {
    assumptions.push(...activity.income.appliedRule.assumptions);
  }
  if (activity.income.flatCapped) {
    assumptions.push("The flat item for hard-to-document expenses reached its yearly cap.");
  }

  const missing: string[] = [];
  if (input.employmentNetMinor === undefined) {
    missing.push("employment-income");
  }
  if (!input.household || Object.keys(input.household).length === 0) {
    missing.push("household");
  }

  return {
    ok: true,
    estimate: {
      kind: "estimate",
      currency: "EUR",
      jurisdiction: "ES",
      community: input.community,
      calculatedOn: input.on,
      activity: activity.income,
      baseMinor,
      allowanceMinor,
      stateAllowanceMinor,
      quota,
      savingsBaseMinor,
      savingsQuota,
      totalQuotaMinor,
      credits,
      employmentDeductionMinor: employmentDeduction,
      balanceMinor,
      refund: balanceMinor < 0,
      rules,
      sources,
      assumptions,
      missing,
    },
  };
}
