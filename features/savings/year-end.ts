import { deductibleContributionMinor } from "@/features/retirement/estimate";
import { estimateAnnualIrpf } from "@/features/taxes/annual-estimate";
import type { CommunityId } from "@/features/taxes/communities";
import type { Household } from "@/features/taxes/personal-allowance";
import { pensionPlanLimits2026 } from "@/features/taxes/rules/es/pension-plan-limits";
import type { RuleSource } from "@/features/taxes/rules/types";
import type { SavingsInput } from "@/features/savings/opportunities";

/** The year's figures the simulator starts from: the same ones as the income tax estimate. */
export type YearEndBase = {
  year: number;
  community: CommunityId;
  incomeMinor: number;
  expensesMinor: number;
  simplifiedModality: boolean;
  household?: Household;
  employmentNetMinor?: number;
};

export type YearEndChoice = {
  /** An expense of the activity moved into December, without VAT, in cents. */
  expenseMinor: number;
  /** A pension plan contribution made before 31 December, in cents. */
  pensionMinor: number;
};

export type YearEndResult = {
  /** Income tax of the year without the two choices, in cents. */
  beforeMinor: number;
  afterMinor: number;
  savingMinor: number;
  /** The saving that comes from each choice taken alone. */
  expenseSavingMinor: number;
  pensionSavingMinor: number;
  /** The part of the contribution the law lets you deduct. */
  deductiblePensionMinor: number;
};

export const yearEndLimits = {
  expenseMaxMinor: 300_000,
  pensionMaxMinor: pensionPlanLimits2026.value.generalLimitMinor + pensionPlanLimits2026.value.selfEmployedExtraMinor,
  /** Above this, a contribution only counts through a plan for the self-employed (PPES). */
  individualPlanMaxMinor: pensionPlanLimits2026.value.generalLimitMinor,
  /** A new item up to this unit price is deducted in full the year it is bought (art. 12.3.e LIS). */
  fullDeductionUnitMinor: 30_000,
} as const;

export const yearEndSources: readonly RuleSource[] = [
  ...pensionPlanLimits2026.sources,
  {
    title: "Libertad de amortización de elementos nuevos de hasta 300 euros (art. 12.3.e LIS)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/en_gb/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/modelo-200-2019/04-liquidacion-i-ii/4_02-detalle-correcciones-resultado-cuenta-ganancias/4_02_12-claves-01003-01004-libertad-nuevo.html",
    consultedOn: "2026-12-10",
  },
];

function taxMinor(base: YearEndBase, extraExpenseMinor: number, pensionReductionMinor: number): number | null {
  const result = estimateAnnualIrpf({
    community: base.community,
    on: `${base.year}-12-31`,
    activity: { incomeMinor: base.incomeMinor, expensesMinor: base.expensesMinor + extraExpenseMinor, simplifiedModality: base.simplifiedModality },
    household: base.household,
    employmentNetMinor: base.employmentNetMinor,
    pensionContributionsMinor: pensionReductionMinor,
    withholdingsMinor: 0,
    instalmentsMinor: 0,
  });
  return result.ok ? Math.max(0, result.estimate.balanceMinor) : null;
}

/**
 * What two decisions taken before 31 December change in the year's income tax. Both run through
 * the same annual estimate as the rest of NEVIO, so the flat item, the scales and the credits all
 * react as they would in the real return. Null when the year has no rules.
 */
export function simulateYearEnd(base: YearEndBase, choice: YearEndChoice): YearEndResult | null {
  const expense = Math.max(0, Math.round(choice.expenseMinor));
  const pension = Math.max(0, Math.round(choice.pensionMinor));
  const netMinor = base.incomeMinor - base.expensesMinor - expense;
  const deductible = deductibleContributionMinor({
    individualMinor: Math.min(pension, yearEndLimits.individualPlanMaxMinor),
    ppesMinor: Math.max(0, pension - yearEndLimits.individualPlanMaxMinor),
    netIncomeMinor: netMinor,
  });
  const before = taxMinor(base, 0, 0);
  const after = taxMinor(base, expense, deductible);
  const expenseOnly = taxMinor(base, expense, 0);
  if (before === null || after === null || expenseOnly === null) return null;
  return {
    beforeMinor: before,
    afterMinor: after,
    savingMinor: Math.max(0, before - after),
    expenseSavingMinor: Math.max(0, before - expenseOnly),
    pensionSavingMinor: Math.max(0, expenseOnly - after),
    deductiblePensionMinor: deductible,
  };
}

/** Days left until 31 December, that day included. Zero once the year is over. */
export function daysLeftInYear(today: string): number {
  const year = Number(today.slice(0, 4));
  const from = Date.UTC(year, Number(today.slice(5, 7)) - 1, Number(today.slice(8, 10)));
  return Math.max(0, Math.round((Date.UTC(year, 11, 31) - from) / 86_400_000) + 1);
}

/** The simulator's starting figures, from the same input as the savings. Null without activity or outside estimación directa. */
export function yearEndBase(input: SavingsInput): YearEndBase | null {
  const s = input.suggestion;
  if (!s || s.counts.used === 0 || input.taxRegime === "modules") return null;
  return {
    year: Number(input.today.slice(0, 4)),
    community: input.community ?? "MD",
    incomeMinor: s.incomeMinor,
    expensesMinor: s.expensesMinor,
    simplifiedModality: input.simplifiedModality !== false,
    household: input.household,
    employmentNetMinor: input.employmentNetMinor,
  };
}
