import { vatDeductionChecksRegistry, vatDeductionChecksSubject } from "@/features/taxes/rules/es/vat-deduction-checks";

/** A business expense of the period whose VAT NEVIO counts as deductible. */
export type DeductibleExpense = { category: string; hasDocument: boolean };

export type DeductionChecks = {
  /** Expenses with VAT counted as deductible. */
  expenses: number;
  /** Of those, the ones with no document attached: the invoice is needed to deduct. */
  withoutDocument: number;
  /** Of those, the ones in the transport category: a mixed-use car is presumed at this percentage. */
  transport: number;
  carPercent: number;
  ruleId: string;
  sourceUrl: string;
};

/**
 * Counts the expenses of a period that deserve a second look before their VAT is deducted.
 * It only counts: no amount is calculated and no estimate changes. Null when no reviewed rule covers the date.
 */
export function deductionChecks(expenses: readonly DeductibleExpense[], onDate: string): DeductionChecks | null {
  const rule = vatDeductionChecksRegistry.applicable(vatDeductionChecksSubject, onDate);
  const source = rule?.sources[0];
  if (!rule || rule.status === "draft" || !source) {
    return null;
  }
  return {
    expenses: expenses.length,
    withoutDocument: expenses.filter((expense) => !expense.hasDocument).length,
    transport: expenses.filter((expense) => expense.category === "transport").length,
    carPercent: rule.value.mixedUseCarPresumedPercent,
    ruleId: rule.id,
    sourceUrl: source.url,
  };
}
