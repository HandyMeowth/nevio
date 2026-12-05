import type { SessionContext } from "@/lib/auth/session";
import { FinanceStoreError, readBusinessInvoiceSummary } from "@/features/finance/services/store";
import { InvoiceStoreError, listInvoices } from "@/features/invoices/services/store";
import { issuedIncomeTotals } from "@/features/invoices/tax-rows";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";

/**
 * The year's figures from the business movements and the issued invoices, as the taxes page reads
 * them. Null when the store cannot be read: the page then shows the form only.
 */
export async function readYearSuggestion(context: SessionContext): Promise<Modelo130Suggestion | null> {
  let invoices: Awaited<ReturnType<typeof listInvoices>> = [];
  try {
    invoices = await listInvoices(context.supabase, context.user.id);
  } catch (error) {
    if (!(error instanceof InvoiceStoreError)) {
      throw error;
    }
  }
  const paid = new Set(invoices.flatMap((invoice) => (invoice.transactionId ? [invoice.transactionId] : [])));
  const issued = invoices.map((invoice) => ({ issueDate: invoice.issueDate, withholdingMinor: invoice.withholdingMinor, lines: invoice.lines }));
  try {
    const result = await readBusinessInvoiceSummary(context.supabase, context.user.id, {
      paid,
      totals: issuedIncomeTotals(issued, { from: "2026-01-01", to: "2026-12-31" }),
    });
    return result.suggestion;
  } catch (error) {
    if (error instanceof FinanceStoreError) {
      return null;
    }
    throw error;
  }
}
