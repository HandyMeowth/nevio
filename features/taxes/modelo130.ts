import { isIsoDate } from "@/features/taxes/rules/dates";
import {
  modelo130LowIncomeRegistry,
  modelo130LowIncomeSubject,
  type LowIncomeReductionValue,
} from "@/features/taxes/rules/es/modelo-130-low-income-reduction";
import {
  modelo130PercentageRegistry,
  modelo130PercentageSubject,
} from "@/features/taxes/rules/es/modelo-130-percentage";
import {
  simplifiedFlatExpensesRegistry,
  simplifiedFlatExpensesSubject,
} from "@/features/taxes/rules/es/simplified-flat-expenses";
import type { PendingLegalBasis, RuleSource, RuleStatus, TaxRule } from "@/features/taxes/rules/types";

export const modelo130UnsupportedPeriodMessage = "NEVIO can estimate Modelo 130 for the fourth quarter of 2026 only.";

const quarterEnd = "2026-12-31";
const maxMinor = 99_999_999_999_999;

export const modelo130BoxOrder = ["01", "02", "03", "04", "05", "06", "07", "11", "12", "13", "14", "15", "16", "17", "18", "19"] as const;

export type Modelo130Box = (typeof modelo130BoxOrder)[number];

export type Modelo130Boxes = Record<Modelo130Box, number>;

export type EarlierBox07 = { filed: false } | { filed: true; minor: number };

export type PriorYearActivity = { kind: "no-activity" } | { kind: "net-income"; minor: number };

export type Modelo130EstimateInput = {
  quarter: number;
  fiscalYear: number;
  incomeMinor: number;
  deductibleExpensesMinor: number;
  simplifiedModality: boolean;
  withholdingsMinor: number;
  earlierBox07: readonly [EarlierBox07, EarlierBox07, EarlierBox07];
  unusedNegativeResultsMinor: number;
  priorYear: PriorYearActivity;
  calculatedOn: string;
};

export type AppliedRule = {
  id: string;
  version: string;
  status: RuleStatus;
  pendingLegalBasis: PendingLegalBasis | null;
  sources: RuleSource[];
};

export type Modelo130Box19Meaning = "to-pay" | "negative-return";

export type Modelo130Estimate = {
  kind: "estimate";
  amountMinor: number;
  currency: "EUR";
  period: {
    quarter: 4;
    fiscalYear: 2026;
    from: "2026-10-01";
    to: "2026-12-31";
    cumulativeFrom: "2026-01-01";
    cumulativeTo: "2026-12-31";
  };
  jurisdiction: "ES";
  calculatedOn: string;
  boxes: Modelo130Boxes;
  box19Meaning: Modelo130Box19Meaning;
  rules: AppliedRule[];
  inputs: Modelo130EstimateInput;
  assumptions: string[];
  missing: string[];
  sources: RuleSource[];
};

export type Modelo130Result = { ok: true; estimate: Modelo130Estimate } | { ok: false; message: string };

const calculationAssumptions = [
  "Boxes 11, 16, and 18 are zero. Farming, the home-loan deduction, and a complementary return are out of scope.",
  "Box 05 is the sum of positive box 07 amounts from quarters 1 to 3. Negative box 07 amounts are ignored. A quarter marked not filed adds nothing. Earlier box 16 amounts are treated as zero.",
  "Box 15 applies only when box 14 is positive, and it never exceeds box 14. When box 14 is negative, box 17 equals box 14.",
  "No income is covered by the reduction of article 32.1 of the income-tax law. There is no farming, livestock, forestry, or fishing activity. The activity is not in Ceuta, Melilla, or La Palma. The Basque Country and Navarre are out of scope.",
  "The figures are cumulative from 1 January to 31 December 2026, for all activities together.",
  "This estimate uses the figures you entered. NEVIO does not decide which expenses are deductible.",
] as const;

function refuse(message: string): Modelo130Result {
  return { ok: false, message };
}

function rulesUnavailable(): Modelo130Result {
  return refuse("The reviewed 2026 Modelo 130 rules are not available.");
}

function tooLarge(): Modelo130Result {
  return refuse("An amount is too large to estimate.");
}

/** Round (minor * percent / 100) to the cent, half up. minor is a non-negative integer of cents. */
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

function add(left: number, right: number): number | null {
  const value = left + right;
  return Number.isSafeInteger(value) ? value : null;
}

function sub(left: number, right: number): number | null {
  const value = left - right;
  return Number.isSafeInteger(value) ? value : null;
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

function copyQuarter(quarter: EarlierBox07): EarlierBox07 {
  return quarter.filed ? { filed: true, minor: quarter.minor } : { filed: false };
}

function copyInput(input: Modelo130EstimateInput): Modelo130EstimateInput {
  const [first, second, third] = input.earlierBox07;
  return {
    quarter: input.quarter,
    fiscalYear: input.fiscalYear,
    incomeMinor: input.incomeMinor,
    deductibleExpensesMinor: input.deductibleExpensesMinor,
    simplifiedModality: input.simplifiedModality,
    withholdingsMinor: input.withholdingsMinor,
    earlierBox07: [copyQuarter(first), copyQuarter(second), copyQuarter(third)],
    unusedNegativeResultsMinor: input.unusedNegativeResultsMinor,
    priorYear:
      input.priorYear.kind === "no-activity"
        ? { kind: "no-activity" }
        : { kind: "net-income", minor: input.priorYear.minor },
    calculatedOn: input.calculatedOn,
  };
}

function reductionMinor(value: LowIncomeReductionValue, prior: PriorYearActivity): number | null {
  if (prior.kind === "no-activity") {
    return Number.isSafeInteger(value.noPriorActivityMinor) && value.noPriorActivityMinor >= 0 ? value.noPriorActivityMinor : null;
  }
  let previous: number | null = null;
  for (const band of value.bands) {
    if (!Number.isSafeInteger(band.upToMinor) || !Number.isSafeInteger(band.reductionMinor) || band.reductionMinor < 0) {
      return null;
    }
    if (previous !== null && band.upToMinor <= previous) {
      return null;
    }
    previous = band.upToMinor;
    if (prior.minor <= band.upToMinor) {
      return band.reductionMinor;
    }
  }
  return Number.isSafeInteger(value.aboveBandsMinor) && value.aboveBandsMinor >= 0 ? value.aboveBandsMinor : null;
}

function applyRule(rule: TaxRule<unknown>): AppliedRule {
  return {
    id: rule.id,
    version: rule.version,
    status: rule.status,
    pendingLegalBasis: rule.pendingLegalBasis
      ? { reason: rule.pendingLegalBasis.reason, recheckOn: rule.pendingLegalBasis.recheckOn }
      : null,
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

function uniqueSources(rules: readonly AppliedRule[]): RuleSource[] {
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

export function estimateModelo130(input: Modelo130EstimateInput): Modelo130Result {
  if (input.quarter !== 4 || input.fiscalYear !== 2026) {
    return refuse(modelo130UnsupportedPeriodMessage);
  }
  if (!isIsoDate(input.calculatedOn)) {
    return refuse("The calculation date is not a calendar date.");
  }
  if (typeof input.simplifiedModality !== "boolean") {
    return refuse("Say whether the simplified modality applies.");
  }

  const amountErrors = [
    minorError(input.incomeMinor, "Income", false),
    minorError(input.deductibleExpensesMinor, "Deductible expenses", false),
    minorError(input.withholdingsMinor, "Withholdings", false),
    minorError(input.unusedNegativeResultsMinor, "Unused negative results", false),
  ];
  for (const [index, quarter] of input.earlierBox07.entries()) {
    if (quarter.filed !== true && quarter.filed !== false) {
      return refuse(`Quarter ${index + 1} is incomplete.`);
    }
    if (quarter.filed) {
      amountErrors.push(minorError(quarter.minor, `Quarter ${index + 1} box 07`, true));
    }
  }
  if (input.priorYear.kind === "net-income") {
    amountErrors.push(minorError(input.priorYear.minor, "Previous-year net income", true));
  } else if (input.priorYear.kind !== "no-activity") {
    return refuse("Say whether there was activity in the previous year.");
  }
  const firstError = amountErrors.find((error) => error !== null);
  if (firstError) {
    return refuse(firstError);
  }

  const percentage = modelo130PercentageRegistry.applicable(modelo130PercentageSubject, quarterEnd);
  const lowIncome = modelo130LowIncomeRegistry.applicable(modelo130LowIncomeSubject, quarterEnd);
  if (!percentage || percentage.value.kind !== "single" || percentage.status === "draft") {
    return rulesUnavailable();
  }
  if (!lowIncome || lowIncome.status === "draft") {
    return rulesUnavailable();
  }
  const paymentPercent = percentage.value.percent;
  if (!Number.isSafeInteger(paymentPercent) || paymentPercent < 0 || paymentPercent > 100) {
    return rulesUnavailable();
  }

  let flatRule: TaxRule<{ percent: number; yearlyCapMinor: number }> | null = null;
  let flatMinor = 0;
  if (input.simplifiedModality) {
    flatRule = simplifiedFlatExpensesRegistry.applicable(simplifiedFlatExpensesSubject, quarterEnd);
    if (!flatRule || flatRule.status === "draft" || flatRule.status === "superseded") {
      return rulesUnavailable();
    }
    if (!Number.isSafeInteger(flatRule.value.percent) || flatRule.value.percent < 0 || flatRule.value.percent > 100) {
      return rulesUnavailable();
    }
    if (!Number.isSafeInteger(flatRule.value.yearlyCapMinor) || flatRule.value.yearlyCapMinor < 0) {
      return rulesUnavailable();
    }
    const difference = sub(input.incomeMinor, input.deductibleExpensesMinor);
    if (difference === null) {
      return tooLarge();
    }
    if (difference > 0) {
      const raw = percentOfMinor(difference, flatRule.value.percent);
      if (raw === null) {
        return tooLarge();
      }
      flatMinor = raw > flatRule.value.yearlyCapMinor ? flatRule.value.yearlyCapMinor : raw;
    }
  }

  const box01 = input.incomeMinor;
  const box02 = add(input.deductibleExpensesMinor, flatMinor);
  if (box02 === null) {
    return tooLarge();
  }
  const box03 = sub(box01, box02);
  if (box03 === null) {
    return tooLarge();
  }
  const box04 = box03 > 0 ? percentOfMinor(box03, paymentPercent) : 0;
  if (box04 === null) {
    return tooLarge();
  }

  let box05 = 0;
  for (const quarter of input.earlierBox07) {
    if (quarter.filed && quarter.minor > 0) {
      const next = add(box05, quarter.minor);
      if (next === null) {
        return tooLarge();
      }
      box05 = next;
    }
  }

  const box06 = input.withholdingsMinor;
  const afterEarlier = sub(box04, box05);
  if (afterEarlier === null) {
    return tooLarge();
  }
  const box07 = sub(afterEarlier, box06);
  if (box07 === null) {
    return tooLarge();
  }
  const box11 = 0;
  const beforeFloor = add(box07, box11);
  if (beforeFloor === null) {
    return tooLarge();
  }
  const box12 = beforeFloor < 0 ? 0 : beforeFloor;
  const box13 = reductionMinor(lowIncome.value, input.priorYear);
  if (box13 === null) {
    return rulesUnavailable();
  }
  const box14 = sub(box12, box13);
  if (box14 === null) {
    return tooLarge();
  }
  const box15 = box14 > 0 ? Math.min(input.unusedNegativeResultsMinor, box14) : 0;
  const box16 = 0;
  let box17: number | null;
  if (box14 < 0) {
    box17 = box14;
  } else {
    const afterCarry = sub(box14, box15);
    box17 = afterCarry === null ? null : sub(afterCarry, box16);
  }
  if (box17 === null) {
    return tooLarge();
  }
  const box18 = 0;
  const box19 = sub(box17, box18);
  if (box19 === null) {
    return tooLarge();
  }

  const rules = [applyRule(percentage), applyRule(lowIncome), ...(flatRule ? [applyRule(flatRule)] : [])];
  const assumptions = uniqueLines([
    ...percentage.assumptions,
    ...lowIncome.assumptions,
    ...(flatRule ? flatRule.assumptions : ["The simplified-modality flat item is not applied."]),
    ...calculationAssumptions,
  ]);

  return {
    ok: true,
    estimate: {
      kind: "estimate",
      amountMinor: box19,
      currency: "EUR",
      period: {
        quarter: 4,
        fiscalYear: 2026,
        from: "2026-10-01",
        to: "2026-12-31",
        cumulativeFrom: "2026-01-01",
        cumulativeTo: "2026-12-31",
      },
      jurisdiction: "ES",
      calculatedOn: input.calculatedOn,
      boxes: {
        "01": box01,
        "02": box02,
        "03": box03,
        "04": box04,
        "05": box05,
        "06": box06,
        "07": box07,
        "11": box11,
        "12": box12,
        "13": box13,
        "14": box14,
        "15": box15,
        "16": box16,
        "17": box17,
        "18": box18,
        "19": box19,
      },
      box19Meaning: box19 > 0 ? "to-pay" : "negative-return",
      rules,
      inputs: copyInput(input),
      assumptions,
      missing: [],
      sources: uniqueSources(rules),
    },
  };
}
