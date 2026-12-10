import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { filingModelsForRegime, relevantFilingModels } from "@/features/reminders/relevance";
import { FinanceStoreError, readBusinessInvoiceRows } from "@/features/finance/services/store";
import { InvoiceStoreError, listInvoices } from "@/features/invoices/services/store";
import { coreFilingModels, type FilingModel } from "@/features/taxes/rules/es/filing-deadlines";

/** The returns this person files, from this year and the last (January closes last year's fourth quarter). Falls back to 130 and 303. Under módulos the 130 is named 131. */
export async function readFilingModels(supabase: SupabaseClient, userId: string, year: number): Promise<FilingModel[]> {
  const regime = await readActivityTaxRegime(supabase, userId);
  try {
    const [rows, invoices] = await Promise.all([
      readBusinessInvoiceRows(supabase, userId, { from: `${year - 1}-01-01`, to: `${year}-12-31` }),
      listInvoices(supabase, userId),
    ]);
    return filingModelsForRegime(
      relevantFilingModels({
        businessRows: rows,
        invoices: invoices.filter((invoice) => invoice.issueDate >= `${year - 1}-01-01`).map((invoice) => ({ clientCountry: invoice.client.country, lines: invoice.lines })),
      }),
      regime,
    );
  } catch (error) {
    if (error instanceof FinanceStoreError || error instanceof InvoiceStoreError) {
      return filingModelsForRegime([...coreFilingModels], regime);
    }
    throw error;
  }
}

/** Null when the activity was never asked, or the column cannot be read. That keeps the Modelo 130. */
async function readActivityTaxRegime(supabase: SupabaseClient, userId: string): Promise<"direct" | "modules" | "unknown" | null> {
  const result = await supabase.from("business_activities").select("tax_regime").eq("user_id", userId).eq("is_current", true);
  if (result.error || !Array.isArray(result.data)) {
    return null;
  }
  const value = result.data.find((row) => row.tax_regime === "modules")?.tax_regime ?? result.data[0]?.tax_regime;
  return value === "direct" || value === "modules" || value === "unknown" ? value : null;
}
