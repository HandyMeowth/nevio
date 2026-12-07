import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { relevantFilingModels } from "@/features/reminders/relevance";
import { FinanceStoreError, readBusinessInvoiceRows } from "@/features/finance/services/store";
import { InvoiceStoreError, listInvoices } from "@/features/invoices/services/store";
import { coreFilingModels, type FilingModel } from "@/features/taxes/rules/es/filing-deadlines";

/** The returns this person files, from this year and the last (January closes last year's fourth quarter). Falls back to 130 and 303. */
export async function readFilingModels(supabase: SupabaseClient, userId: string, year: number): Promise<FilingModel[]> {
  try {
    const [rows, invoices] = await Promise.all([
      readBusinessInvoiceRows(supabase, userId, { from: `${year - 1}-01-01`, to: `${year}-12-31` }),
      listInvoices(supabase, userId),
    ]);
    return relevantFilingModels({
      businessRows: rows,
      invoices: invoices.filter((invoice) => invoice.issueDate >= `${year - 1}-01-01`).map((invoice) => ({ clientCountry: invoice.client.country, lines: invoice.lines })),
    });
  } catch (error) {
    if (error instanceof FinanceStoreError || error instanceof InvoiceStoreError) {
      return [...coreFilingModels];
    }
    throw error;
  }
}
