import { parseAmount } from "@/features/finance/csv/amount";
import { isVatTreatment, isWithholdingPercent } from "@/features/finance/invoice-amounts";
import { vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";
import { modelo130PercentageRegistry, modelo130PercentageSubject } from "@/features/taxes/rules/es/modelo-130-percentage";

export type QuickSetAsideInput = {
  /** Invoiced in the quarter, without VAT. */
  income: string;
  /** The VAT rate on those invoices. */
  vatTreatment: string;
  /** The income tax your clients withhold on those invoices: 0, 7 or 15. */
  withholdingPercent: number;
  /** Business expenses of the quarter, without VAT. */
  expenses: string;
  /** VAT paid on those expenses. */
  vatPaid: string;
};

export type QuickSetAside = {
  vatChargedMinor: number;
  vatPaidMinor: number;
  /** VAT charged minus VAT paid, or zero when that is negative. */
  vatMinor: number;
  netMinor: number;
  incomeTaxPercent: number;
  withheldMinor: number;
  /** The percentage of (income - expenses), minus what clients withheld, or zero when that is negative. */
  incomeTaxMinor: number;
  totalMinor: number;
};

export type QuickSetAsideResult = { ok: true; estimate: QuickSetAside } | { ok: false; field: "income" | "expenses" | "vatPaid" | "vatTreatment" | "withholdingPercent" | "rule" };

function halfUp(numerator: number, denominator: number): number {
  return Math.floor((numerator * 2 + denominator) / (denominator * 2));
}

function amount(text: string, emptyIsZero: boolean): number | null {
  if (emptyIsZero && text.trim() === "") {
    return 0;
  }
  const parsed = parseAmount(text);
  return parsed.ok && parsed.minor >= 0 && parsed.minor <= 100_000_000_00 ? parsed.minor : null;
}

/**
 * A rough amount to keep aside from one quarter's invoices, by the same two rules as the app:
 * VAT charged minus VAT paid, and the Modelo 130 percentage of income minus expenses, less what
 * clients already withheld. It is not a return: earlier quarters, credits and reductions are left out.
 *
 * The flat item for hard-to-document expenses is left out too: this calculator never asks whether the
 * reader is in the simplified modality, so it cannot apply it. The reserve is higher than the Modelo
 * 130, never lower, and the notes on the page say so.
 */
export function quickSetAside(input: QuickSetAsideInput): QuickSetAsideResult {
  const incomeMinor = amount(input.income, false);
  if (incomeMinor === null) {
    return { ok: false, field: "income" };
  }
  const expensesMinor = amount(input.expenses, true);
  if (expensesMinor === null) {
    return { ok: false, field: "expenses" };
  }
  const vatPaidMinor = amount(input.vatPaid, true);
  if (vatPaidMinor === null) {
    return { ok: false, field: "vatPaid" };
  }
  if (!isVatTreatment(input.vatTreatment)) {
    return { ok: false, field: "vatTreatment" };
  }
  if (!isWithholdingPercent(input.withholdingPercent)) {
    return { ok: false, field: "withholdingPercent" };
  }
  const percentage = modelo130PercentageRegistry.applicable(modelo130PercentageSubject, vatRates2026.validTo ?? "2026-12-31");
  if (!percentage || percentage.value.kind !== "single" || percentage.status === "draft") {
    return { ok: false, field: "rule" };
  }
  const vatChargedMinor = halfUp(incomeMinor * vatRates2026.value[input.vatTreatment], 100);
  const vatMinor = Math.max(vatChargedMinor - vatPaidMinor, 0);
  const netMinor = incomeMinor - expensesMinor;
  const onNet = netMinor > 0 ? halfUp(netMinor * percentage.value.percent, 100) : 0;
  const withheldMinor = halfUp(incomeMinor * input.withholdingPercent, 100);
  const incomeTaxMinor = Math.max(onNet - withheldMinor, 0);
  return {
    ok: true,
    estimate: { vatChargedMinor, vatPaidMinor, vatMinor, netMinor, incomeTaxPercent: percentage.value.percent, withheldMinor, incomeTaxMinor, totalMinor: vatMinor + incomeTaxMinor },
  };
}

export type WhatIf = {
  /** What to set aside with the figures as they are. */
  baseMinor: number;
  /** What to set aside with the change applied. */
  afterMinor: number;
  /** After minus base. Negative when the change lowers it. */
  deltaMinor: number;
};

/**
 * The same quarter with one change: more invoiced, or one more expense with its VAT.
 * It runs the same rules twice and returns both figures, so the difference is a calculation,
 * never an estimate of an estimate.
 */
export function whatIf(
  input: QuickSetAsideInput,
  change: { extraIncomeMinor: number; extraExpenseMinor: number; expenseVatPercent: number },
): WhatIf | null {
  const base = quickSetAside(input);
  if (!base.ok) {
    return null;
  }
  const minorToText = (minor: number) => (minor / 100).toFixed(2);
  const income = amount(input.income, false) ?? 0;
  const expenses = amount(input.expenses, true) ?? 0;
  const vatPaid = amount(input.vatPaid, true) ?? 0;
  const extraVat = halfUp(change.extraExpenseMinor * change.expenseVatPercent, 100);
  const after = quickSetAside({
    ...input,
    income: minorToText(income + change.extraIncomeMinor),
    expenses: minorToText(expenses + change.extraExpenseMinor),
    vatPaid: minorToText(vatPaid + extraVat),
  });
  if (!after.ok) {
    return null;
  }
  return {
    baseMinor: base.estimate.totalMinor,
    afterMinor: after.estimate.totalMinor,
    deltaMinor: after.estimate.totalMinor - base.estimate.totalMinor,
  };
}
