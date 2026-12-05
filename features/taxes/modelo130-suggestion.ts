import { categoryKind } from "@/features/finance/categories";
import { deriveInvoiceAmounts, type BusinessInvoiceRow } from "@/features/finance/invoice-amounts";

export type Modelo130Suggestion = {
  /** Receipts without VAT of the movements labelled client receipt or other income. */
  incomeMinor: number;
  /** Payments without VAT of the movements labelled as an expense or a social contribution. */
  expensesMinor: number;
  /** Income tax withheld by clients on those receipts. */
  withholdingsMinor: number;
  /** The part of the expenses paid as social contributions (RETA). */
  contributionsMinor: number;
  counts: {
    used: number;
    /** Business movements without VAT details. */
    missingDetails: number;
    /** Business movements not in EUR. */
    otherCurrency: number;
    /** Business movements whose bank label is neither income nor expense: salary, transfers, tax payments, refunds, loans, unlabeled. */
    otherLabel: number;
  };
};

const incomeLabels = new Set(["client_receipt", "other_income"]);

/**
 * Figures proposed for the Modelo 130 form, from the business movements of the year.
 * It only adds what the user stated. It does not decide whether an expense is deductible.
 */
export function suggestModelo130(
  rows: readonly (BusinessInvoiceRow & { category: string })[],
  /** Invoices issued in the period: income is counted at the invoice date, not at the day it was paid. */
  issued: { baseMinor: number; withholdingMinor: number; invoices: number } = { baseMinor: 0, withholdingMinor: 0, invoices: 0 },
): Modelo130Suggestion | null {
  const suggestion: Modelo130Suggestion = {
    incomeMinor: 0,
    expensesMinor: 0,
    withholdingsMinor: 0,
    contributionsMinor: 0,
    counts: { used: 0, missingDetails: 0, otherCurrency: 0, otherLabel: 0 },
  };
  for (const row of rows) {
    if (row.currency !== "EUR") {
      suggestion.counts.otherCurrency += 1;
      continue;
    }
    const amounts = deriveInvoiceAmounts(row);
    if (!amounts) {
      suggestion.counts.missingDetails += 1;
      continue;
    }
    if (amounts.direction === "inflow" && incomeLabels.has(row.category)) {
      suggestion.incomeMinor += amounts.baseMinor;
      suggestion.withholdingsMinor += amounts.withholdingMinor;
      suggestion.counts.used += 1;
    } else if (amounts.direction === "outflow" && (categoryKind(row.category) === "expense" || row.category === "social_contribution")) {
      suggestion.expensesMinor += amounts.baseMinor;
      if (row.category === "social_contribution") {
        suggestion.contributionsMinor += amounts.baseMinor;
      }
      suggestion.counts.used += 1;
    } else {
      suggestion.counts.otherLabel += 1;
    }
  }
  suggestion.incomeMinor += issued.baseMinor;
  suggestion.withholdingsMinor += issued.withholdingMinor;
  suggestion.counts.used += issued.invoices;
  const totals = [suggestion.incomeMinor, suggestion.expensesMinor, suggestion.withholdingsMinor];
  return totals.every((value) => Number.isSafeInteger(value)) ? suggestion : null;
}
