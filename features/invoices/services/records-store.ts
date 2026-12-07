import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { InvoiceRecord } from "@/features/invoices/records";

const recordRow = z.object({
  sequence: z.number().int(),
  kind: z.enum(["alta", "anulacion"]),
  issuer_tax_id: z.string(),
  series_number: z.string(),
  issue_date: z.string(),
  invoice_type: z.string().nullable(),
  vat_total: z.string().nullable(),
  total: z.string().nullable(),
  previous_hash: z.string().nullable(),
  generated_at: z.string(),
  hash: z.string(),
});

/** The user's invoicing records in chain order. Null while the table does not exist or cannot be read. */
export async function readInvoiceRecords(supabase: SupabaseClient, userId: string): Promise<InvoiceRecord[] | null> {
  const records: InvoiceRecord[] = [];
  for (let from = 0; ; from += 1000) {
    const page = await supabase
      .from("invoice_records")
      .select("sequence, kind, issuer_tax_id, series_number, issue_date, invoice_type, vat_total, total, previous_hash, generated_at, hash")
      .eq("user_id", userId)
      .order("sequence", { ascending: true })
      .range(from, from + 999);
    if (page.error) {
      return null;
    }
    const parsed = z.array(recordRow).safeParse(page.data ?? []);
    if (!parsed.success) {
      return null;
    }
    for (const row of parsed.data) {
      records.push({
        sequence: row.sequence,
        kind: row.kind,
        issuerTaxId: row.issuer_tax_id,
        seriesNumber: row.series_number,
        issueDate: row.issue_date,
        invoiceType: row.invoice_type,
        vatTotal: row.vat_total,
        total: row.total,
        previousHash: row.previous_hash,
        generatedAt: row.generated_at,
        hash: row.hash,
      });
    }
    if (parsed.data.length < 1000) {
      return records;
    }
  }
}
