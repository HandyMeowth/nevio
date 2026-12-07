import { summarizeBusinessInvoices } from "@/features/finance/invoice-amounts";
import type { SharedData } from "@/features/gestor/services/shares";

export type QuarterFigures = {
  quarter: 1 | 2 | 3 | 4;
  invoices: number;
  incomeBaseMinor: number;
  vatChargedMinor: number;
  withholdingMinor: number;
  expenseBaseMinor: number;
  vatPaidMinor: number;
  /** Business payments without their VAT stated: they count for nothing above. */
  incompleteExpenses: number;
};

function quarterOf(date: string): 1 | 2 | 3 | 4 {
  const month = Number(date.slice(5, 7));
  return month <= 3 ? 1 : month <= 6 ? 2 : month <= 9 ? 3 : 4;
}

/** Income from the invoices issued, expenses from the business payments, by quarter of 2026. */
export function quarterFigures(data: Pick<SharedData, "invoices" | "movements">): QuarterFigures[] {
  return ([1, 2, 3, 4] as const).map((quarter) => {
    const invoices = data.invoices.filter((invoice) => quarterOf(invoice.issueDate) === quarter);
    const expenses = data.movements.filter((row) => row.amountMinor < 0 && quarterOf(row.bookingDate) === quarter);
    const summary = summarizeBusinessInvoices(
      expenses.map((row) => ({ amountMinor: row.amountMinor, currency: row.currency, vatTreatment: row.vatTreatment, withholdingPercent: null })),
    );
    return {
      quarter,
      invoices: invoices.length,
      incomeBaseMinor: invoices.reduce((sum, invoice) => sum + invoice.baseMinor, 0),
      vatChargedMinor: invoices.reduce((sum, invoice) => sum + invoice.vatMinor, 0),
      withholdingMinor: invoices.reduce((sum, invoice) => sum + invoice.withholdingMinor, 0),
      expenseBaseMinor: summary?.outflowBaseMinor ?? 0,
      vatPaidMinor: summary?.vatPaidMinor ?? 0,
      incompleteExpenses: (summary?.incompleteMovements ?? 0) + (summary?.otherCurrencyMovements ?? 0),
    };
  });
}
