import { percentOfMinor } from "@/features/taxes/rounding";
import {
  simplifiedFlatExpensesRegistry,
  simplifiedFlatExpensesSubject,
} from "@/features/taxes/rules/es/simplified-flat-expenses";
import type { TaxRule } from "@/features/taxes/rules/types";

export type ActivityInput = {
  /** Receipts of the year without VAT, counted at the invoice date. */
  incomeMinor: number;
  /** Deductible expenses of the year without VAT, including the RETA contributions. */
  expensesMinor: number;
  /** True for estimación directa simplificada, which carries the flat item. */
  simplifiedModality: boolean;
  /** Last day of the fiscal year, used to pick the rule in force. */
  on: string;
};

export type ActivityNetIncome = {
  /** Income less expenses, before the flat item. */
  beforeFlatMinor: number;
  /** The flat item for expenses that are hard to document, capped for the year. */
  flatMinor: number;
  /** Whether the cap, rather than the percentage, decided the flat item. */
  flatCapped: boolean;
  netMinor: number;
  appliedRule: TaxRule<{ percent: number; yearlyCapMinor: number }> | null;
};

export type ActivityResult =
  | { ok: true; income: ActivityNetIncome }
  | { ok: false; message: string };

/**
 * The net income of the activity for the year: what the tax is built on. The flat item comes from
 * the same rule the quarterly Modelo 130 applies, so the yearly figure and the four quarterly ones
 * are rounded the same way and cannot drift apart.
 *
 * It applies no reduction of its own. The flat item never turns a positive result negative,
 * because the law computes it on positive net income only.
 */
export function activityNetIncome(input: ActivityInput): ActivityResult {
  const { incomeMinor, expensesMinor } = input;
  if (!Number.isSafeInteger(incomeMinor) || !Number.isSafeInteger(expensesMinor)) {
    return { ok: false, message: "An amount is too large to estimate." };
  }
  const beforeFlatMinor = incomeMinor - expensesMinor;
  if (!Number.isSafeInteger(beforeFlatMinor)) {
    return { ok: false, message: "An amount is too large to estimate." };
  }
  if (!input.simplifiedModality) {
    return {
      ok: true,
      income: { beforeFlatMinor, flatMinor: 0, flatCapped: false, netMinor: beforeFlatMinor, appliedRule: null },
    };
  }

  const rule = simplifiedFlatExpensesRegistry.applicable(simplifiedFlatExpensesSubject, input.on);
  if (!rule || rule.status === "draft" || rule.status === "superseded") {
    return { ok: false, message: "The rules for this year are not available." };
  }
  const { percent, yearlyCapMinor } = rule.value;
  if (!Number.isSafeInteger(percent) || percent < 0 || percent > 100) {
    return { ok: false, message: "The rules for this year are not available." };
  }
  if (!Number.isSafeInteger(yearlyCapMinor) || yearlyCapMinor < 0) {
    return { ok: false, message: "The rules for this year are not available." };
  }

  let flatMinor = 0;
  let flatCapped = false;
  if (beforeFlatMinor > 0) {
    const raw = percentOfMinor(beforeFlatMinor, percent);
    if (raw === null) {
      return { ok: false, message: "An amount is too large to estimate." };
    }
    flatCapped = raw > yearlyCapMinor;
    flatMinor = flatCapped ? yearlyCapMinor : raw;
  }
  return {
    ok: true,
    income: { beforeFlatMinor, flatMinor, flatCapped, netMinor: beforeFlatMinor - flatMinor, appliedRule: rule },
  };
}

export type GeneralBaseInput = {
  activityNetMinor: number;
  /**
   * Net income from employment for the year, as the payer's withholding certificate states it.
   * NEVIO does not derive it from the payslips: the certificate is the figure the AEAT holds.
   */
  employmentNetMinor?: number;
  /** Contributions to a pension plan, which reduce the base within the yearly limit. */
  pensionContributionsMinor?: number;
  /** Net rental income. A loss offsets the other income of the general base. */
  rentalNetMinor?: number;
};

/**
 * The base liquidable general: what the scales are applied to. Reductions cannot push it below
 * zero; what they cannot absorb is lost for the year rather than carried anywhere by NEVIO.
 */
export function generalBaseMinor(input: GeneralBaseInput): number {
  const gross = input.activityNetMinor + (input.employmentNetMinor ?? 0) + (input.rentalNetMinor ?? 0);
  const reduced = gross - (input.pensionContributionsMinor ?? 0);
  return Math.max(0, reduced);
}
