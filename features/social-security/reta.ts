import { isIsoDate } from "@/features/taxes/rules/dates";
import {
  retaBracketsRegistry,
  retaBracketsSubject,
  type RetaBracket,
  type RetaIncomeBound,
} from "@/features/taxes/rules/es/reta-brackets";
import { retaNetIncomeRegistry, retaNetIncomeSubject } from "@/features/taxes/rules/es/reta-net-income";
import { retaRatesRegistry, retaRatesSubject, type RetaRatesValue } from "@/features/taxes/rules/es/reta-rates";
import type { RuleSource, RuleStatus, TaxRule } from "@/features/taxes/rules/types";

export const retaUnpublishedYearMessage = "The 2027 contribution tables are not published yet.";

const ruleDate = "2026-12-31";
const maxMinor = 99_999_999_999_999;

export type RetaEstimateInput = {
  year: number;
  netIncomeMinor: number;
  contributionsMinor: number;
  companyPartner: boolean;
  calculatedOn: string;
};

export type AppliedRetaRule = {
  id: string;
  version: string;
  status: RuleStatus;
  pendingLegalBasis: null;
  sources: RuleSource[];
};

export type RetaEstimate = {
  kind: "estimate";
  currency: "EUR";
  period: { year: 2026; from: "2026-01-01"; to: "2026-12-31" };
  jurisdiction: "ES";
  calculatedOn: string;
  minimumContributionMinor: number;
  maximumContributionMinor: number;
  steps: {
    netIncomeMinor: number;
    contributionsMinor: number;
    incomeAfterAddingContributionsMinor: number;
    deductionPercent: number;
    deductionMinor: number;
    yearlyIncomeMinor: number;
    monthlyIncomeMinor: number;
    table: RetaBracket["table"];
    bracket: number;
    minimumBaseMinor: number;
    maximumBaseMinor: number;
    totalRateHundredthsOfPercent: number;
    minimumContributionMinor: number;
    maximumContributionMinor: number;
  };
  rules: AppliedRetaRule[];
  inputs: RetaEstimateInput;
  assumptions: string[];
  missing: string[];
  sources: RuleSource[];
};

export type RetaResult = { ok: true; estimate: RetaEstimate } | { ok: false; message: string };

function refuse(message: string): RetaResult {
  return { ok: false, message };
}

function minorError(value: number, label: string, allowNegative: boolean): string | null {
  if (!Number.isSafeInteger(value) || Math.abs(value) > maxMinor) {
    return `${label} has to be a whole number of cents.`;
  }
  if (!allowNegative && value < 0) {
    return `${label} cannot be negative.`;
  }
  return null;
}

function add(left: number, right: number): number | null {
  const value = left + right;
  return Number.isSafeInteger(value) ? value : null;
}

function sub(left: number, right: number): number | null {
  const value = left - right;
  return Number.isSafeInteger(value) ? value : null;
}

/** Round (minor * percent / 100) to the cent, half up. minor is non-negative. */
function percentOfMinor(minor: number, percent: number): number | null {
  if (!Number.isSafeInteger(minor) || minor < 0 || !Number.isSafeInteger(percent) || percent < 0 || percent > 100) {
    return null;
  }
  const product = minor * percent;
  if (!Number.isSafeInteger(product)) {
    return null;
  }
  const quotient = Math.trunc(product / 100);
  const remainder = product % 100;
  return remainder >= 50 ? quotient + 1 : quotient;
}

/** Round minor / months to the cent, half away from zero. */
function divideHalfUp(minor: number, months: number): number | null {
  if (!Number.isSafeInteger(minor) || !Number.isSafeInteger(months) || months <= 0) {
    return null;
  }
  const negative = minor < 0;
  const magnitude = negative ? -minor : minor;
  if (!Number.isSafeInteger(magnitude)) {
    return null;
  }
  const quotient = Math.trunc(magnitude / months);
  const remainder = magnitude % months;
  const half = Math.trunc(months / 2);
  const rounded = remainder >= half ? quotient + 1 : quotient;
  const signed = negative ? -rounded : rounded;
  return Number.isSafeInteger(signed) ? signed : null;
}

/** Round (base * hundredths of a percent / 10_000) to the cent, half up. */
export function contributionOfBase(baseMinor: number, hundredthsOfPercent: number): number | null {
  if (!Number.isSafeInteger(baseMinor) || baseMinor < 0 || !Number.isSafeInteger(hundredthsOfPercent) || hundredthsOfPercent < 0) {
    return null;
  }
  const product = baseMinor * hundredthsOfPercent;
  if (!Number.isSafeInteger(product)) {
    return null;
  }
  const quotient = Math.trunc(product / 10_000);
  const remainder = product % 10_000;
  return remainder >= 5_000 ? quotient + 1 : quotient;
}

export function totalRate(value: RetaRatesValue): number | null {
  const parts = [
    value.commonContingenciesHundredths,
    value.professionalContingenciesHundredths,
    value.cessationOfActivityHundredths,
    value.vocationalTrainingHundredths,
    value.intergenerationalEquityHundredths,
  ];
  let total = 0;
  for (const part of parts) {
    if (!Number.isSafeInteger(part) || part < 0) {
      return null;
    }
    const next = add(total, part);
    if (next === null) {
      return null;
    }
    total = next;
  }
  return total;
}

function incomeMatches(bound: RetaIncomeBound, monthlyMinor: number): boolean {
  switch (bound.kind) {
    case "up-to":
      return monthlyMinor <= bound.minor;
    case "over-up-to":
      return monthlyMinor > bound.overMinor && monthlyMinor <= bound.upToMinor;
    case "over-under":
      return monthlyMinor > bound.overMinor && monthlyMinor < bound.underMinor;
    case "from-up-to":
      return monthlyMinor >= bound.fromMinor && monthlyMinor <= bound.upToMinor;
    case "over":
      return monthlyMinor > bound.overMinor;
  }
}

function applyRule(rule: TaxRule<unknown>): AppliedRetaRule {
  return {
    id: rule.id,
    version: rule.version,
    status: rule.status,
    pendingLegalBasis: null,
    sources: rule.sources.map((source) => ({ ...source })),
  };
}

function uniqueLines(lines: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const line of lines) {
    if (seen.has(line)) {
      continue;
    }
    seen.add(line);
    result.push(line);
  }
  return result;
}

function uniqueSources(rules: readonly AppliedRetaRule[]): RuleSource[] {
  const seen = new Set<string>();
  const sources: RuleSource[] = [];
  for (const rule of rules) {
    for (const source of rule.sources) {
      if (seen.has(source.url)) {
        continue;
      }
      seen.add(source.url);
      sources.push(source);
    }
  }
  return sources;
}

export function estimateReta(input: RetaEstimateInput): RetaResult {
  if (input.year !== 2026) {
    return refuse(retaUnpublishedYearMessage);
  }
  if (!isIsoDate(input.calculatedOn)) {
    return refuse("The calculation date is not a calendar date.");
  }
  if (typeof input.companyPartner !== "boolean") {
    return refuse("Say whether you are a company partner.");
  }
  const amountError =
    minorError(input.netIncomeMinor, "Net income", true) ?? minorError(input.contributionsMinor, "Contributions", false);
  if (amountError) {
    return refuse(amountError);
  }

  const bracketsRule = retaBracketsRegistry.applicable(retaBracketsSubject, ruleDate);
  const ratesRule = retaRatesRegistry.applicable(retaRatesSubject, ruleDate);
  const incomeRule = retaNetIncomeRegistry.applicable(retaNetIncomeSubject, ruleDate);
  if (!bracketsRule || bracketsRule.status !== "reviewed" || !ratesRule || ratesRule.status !== "reviewed" || !incomeRule || incomeRule.status !== "reviewed") {
    return refuse("The reviewed 2026 RETA rules are not available.");
  }

  const rate = totalRate(ratesRule.value);
  const months = incomeRule.value.months;
  if (rate === null || !Number.isSafeInteger(months) || months <= 0) {
    return refuse("The reviewed 2026 RETA rules are not available.");
  }
  const deductionPercent = input.companyPartner ? incomeRule.value.companyPartnerDeductionPercent : incomeRule.value.standardDeductionPercent;
  if (!Number.isSafeInteger(deductionPercent) || deductionPercent < 0 || deductionPercent > 100) {
    return refuse("The reviewed 2026 RETA rules are not available.");
  }

  const incomeAfterAddingContributions = add(input.netIncomeMinor, input.contributionsMinor);
  if (incomeAfterAddingContributions === null) {
    return refuse("An amount is too large to estimate.");
  }
  const deductionMinor =
    incomeAfterAddingContributions > 0 ? percentOfMinor(incomeAfterAddingContributions, deductionPercent) : 0;
  if (deductionMinor === null) {
    return refuse("An amount is too large to estimate.");
  }
  const yearlyIncomeMinor = sub(incomeAfterAddingContributions, deductionMinor);
  if (yearlyIncomeMinor === null) {
    return refuse("An amount is too large to estimate.");
  }
  const monthlyIncomeMinor = divideHalfUp(yearlyIncomeMinor, months);
  if (monthlyIncomeMinor === null) {
    return refuse("An amount is too large to estimate.");
  }

  const matched = bracketsRule.value.brackets.filter((bracket) => incomeMatches(bracket.income, monthlyIncomeMinor));
  if (matched.length !== 1) {
    return refuse("The reviewed 2026 RETA rules are not available.");
  }
  const bracket = matched[0];
  if (!bracket) {
    return refuse("The reviewed 2026 RETA rules are not available.");
  }
  const minimumContributionMinor = contributionOfBase(bracket.minimumBaseMinor, rate);
  const maximumContributionMinor = contributionOfBase(bracket.maximumBaseMinor, rate);
  if (minimumContributionMinor === null || maximumContributionMinor === null) {
    return refuse("An amount is too large to estimate.");
  }

  const rules = [applyRule(bracketsRule), applyRule(ratesRule), applyRule(incomeRule)];
  return {
    ok: true,
    estimate: {
      kind: "estimate",
      currency: "EUR",
      period: { year: 2026, from: "2026-01-01", to: "2026-12-31" },
      jurisdiction: "ES",
      calculatedOn: input.calculatedOn,
      minimumContributionMinor,
      maximumContributionMinor,
      steps: {
        netIncomeMinor: input.netIncomeMinor,
        contributionsMinor: input.contributionsMinor,
        incomeAfterAddingContributionsMinor: incomeAfterAddingContributions,
        deductionPercent,
        deductionMinor,
        yearlyIncomeMinor,
        monthlyIncomeMinor,
        table: bracket.table,
        bracket: bracket.bracket,
        minimumBaseMinor: bracket.minimumBaseMinor,
        maximumBaseMinor: bracket.maximumBaseMinor,
        totalRateHundredthsOfPercent: rate,
        minimumContributionMinor,
        maximumContributionMinor,
      },
      rules,
      inputs: { ...input },
      assumptions: uniqueLines([
        ...bracketsRule.assumptions,
        ...ratesRule.assumptions,
        ...incomeRule.assumptions,
        "The self-employed person chooses the contribution base inside the bracket. This estimate shows the minimum and the maximum, not a chosen base.",
        "Social Security compares the bases paid with the real net income after the year and charges or refunds the difference. This estimate does not make that true-up.",
        "Reductions such as the cuota reducida are not applied. The reduced flat rate for new self-employed workers is not shown.",
        "Pluriactivity is not part of this estimate.",
        "This is an estimate from figures you entered. NEVIO does not register you or pay a contribution.",
      ]),
      missing: [],
      sources: uniqueSources(rules),
    },
  };
}
