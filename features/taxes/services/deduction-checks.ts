import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { FinanceStoreError } from "@/features/finance/services/store";
import type { DeductibleExpense } from "@/features/taxes/deduction-checks";

const pageSize = 1000;
const idChunk = 100;
const rowSchema = z.object({ id: z.string().uuid(), category: z.string() });
const failure = "The expenses could not be read.";

/**
 * Business expenses of a period with a VAT rate stated, and whether each has a document attached.
 * These are the movements whose VAT the Modelo 303 estimate counts as deductible.
 */
export async function readDeductibleExpenses(supabase: SupabaseClient, userId: string, period: { from: string; to: string }): Promise<DeductibleExpense[]> {
  const rows: z.infer<typeof rowSchema>[] = [];
  for (let from = 0; ; from += pageSize) {
    const page = await supabase
      .from("transactions")
      .select("id, category")
      .eq("user_id", userId)
      .eq("activity_scope", "business")
      .lt("amount", 0)
      .in("vat_treatment", ["rate_21", "rate_10", "rate_4"])
      .gte("booking_date", period.from)
      .lte("booking_date", period.to)
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    const parsed = z.array(rowSchema).safeParse(page.data ?? []);
    if (page.error || !parsed.success) {
      throw new FinanceStoreError(failure);
    }
    rows.push(...parsed.data);
    if (parsed.data.length < pageSize) {
      break;
    }
  }
  const withDocument = new Set<string>();
  for (let start = 0; start < rows.length; start += idChunk) {
    const ids = rows.slice(start, start + idChunk).map((row) => row.id);
    const found = await supabase.from("documents").select("transaction_id").eq("user_id", userId).in("transaction_id", ids);
    const parsed = z.array(z.object({ transaction_id: z.string().uuid() })).safeParse(found.data ?? []);
    if (found.error || !parsed.success) {
      throw new FinanceStoreError(failure);
    }
    for (const row of parsed.data) {
      withDocument.add(row.transaction_id);
    }
  }
  return rows.map((row) => ({ category: row.category, hasDocument: withDocument.has(row.id) }));
}
