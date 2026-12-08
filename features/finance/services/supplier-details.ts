import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { vatTreatments, movementVatTreatments } from "@/features/finance/invoice-amounts";
import { decimalToMinor } from "@/features/finance/money";
import { FinanceStoreError } from "@/features/finance/services/store";
import type { BookExpense } from "@/features/taxes/aeat/libros-registro";

export type SupplierDetails = { supplierTaxId: string | null; supplierInvoiceNumber: string | null };

/** Postgres "undefined column": the supplier migration is not applied yet. */
function missingColumn(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && (error.code === "42703" || /supplier_(tax_id|invoice_number)/.test(error.message ?? "")));
}

/** A tax id as the AEAT writes it: capitals and digits, no spaces, dots or dashes. */
export function normalizeSupplierTaxId(value: string): string {
  return value.toUpperCase().replace(/[\s.\-/]/g, "");
}

export function isSupplierTaxId(value: string): boolean {
  return /^[A-Z0-9]{2,20}$/.test(value);
}

export function isSupplierInvoiceNumber(value: string): boolean {
  return value.length >= 1 && value.length <= 40 && value === value.trim();
}

/** The supplier of some movements. Null while the columns do not exist yet. */
export async function readSupplierDetails(supabase: SupabaseClient, userId: string, ids: readonly string[]): Promise<Map<string, SupplierDetails> | null> {
  const details = new Map<string, SupplierDetails>();
  if (ids.length === 0) {
    return details;
  }
  const result = await supabase.from("transactions").select("id, supplier_tax_id, supplier_invoice_number").eq("user_id", userId).in("id", [...ids]);
  if (missingColumn(result.error)) {
    return null;
  }
  if (result.error) {
    throw new FinanceStoreError("The supplier details could not be read.");
  }
  const parsed = z
    .array(z.object({ id: z.string(), supplier_tax_id: z.string().nullable(), supplier_invoice_number: z.string().nullable() }))
    .safeParse(result.data ?? []);
  if (!parsed.success) {
    throw new FinanceStoreError("The supplier details could not be read.");
  }
  for (const row of parsed.data) {
    details.set(row.id, { supplierTaxId: row.supplier_tax_id, supplierInvoiceNumber: row.supplier_invoice_number });
  }
  return details;
}

export async function updateSupplierDetails(supabase: SupabaseClient, userId: string, input: { transactionId: string } & SupplierDetails) {
  const failure = "The supplier details could not be saved.";
  const updated = await supabase
    .from("transactions")
    .update({ supplier_tax_id: input.supplierTaxId, supplier_invoice_number: input.supplierInvoiceNumber })
    .eq("id", input.transactionId)
    .eq("user_id", userId)
    .eq("activity_scope", "business")
    .lt("amount", 0)
    .select("id");
  if (missingColumn(updated.error)) {
    throw new FinanceStoreError("Supplier details are not available yet.");
  }
  if (updated.error) {
    throw new FinanceStoreError(failure);
  }
  if ((updated.data ?? []).length === 0) {
    throw new FinanceStoreError(failure);
  }
}

const pageSize = 1000;

const expenseRow = z.object({
  id: z.string(),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: z.string(),
  currency: z.string(),
  category: z.string(),
  vat_treatment: z.enum(movementVatTreatments).nullable(),
  original_description: z.string(),
  supplier_tax_id: z.string().nullable().optional(),
  supplier_invoice_number: z.string().nullable().optional(),
});

/** Business payments made in the period, for the received invoices book. */
export async function readBookExpenses(supabase: SupabaseClient, userId: string, period: { from: string; to: string }): Promise<BookExpense[]> {
  const failure = "The payments could not be read.";
  const base = "id, booking_date, amount::text, currency, category, vat_treatment, original_description";
  let columns = `${base}, supplier_tax_id, supplier_invoice_number`;
  const expenses: BookExpense[] = [];
  for (let from = 0; ; from += pageSize) {
    const page = await supabase
      .from("transactions")
      .select(columns)
      .eq("user_id", userId)
      .eq("activity_scope", "business")
      .lt("amount", 0)
      .gte("booking_date", period.from)
      .lte("booking_date", period.to)
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (missingColumn(page.error) && columns !== base) {
      columns = base;
      from -= pageSize;
      continue;
    }
    if (page.error) {
      throw new FinanceStoreError(failure);
    }
    const parsed = z.array(expenseRow).safeParse(page.data ?? []);
    if (!parsed.success) {
      throw new FinanceStoreError(failure);
    }
    for (const row of parsed.data) {
      const amountMinor = decimalToMinor(row.amount);
      if (amountMinor === null) {
        throw new FinanceStoreError(failure);
      }
      expenses.push({
        bookingDate: row.booking_date,
        amountMinor,
        currency: row.currency,
        category: row.category,
        vatTreatment: row.vat_treatment,
        description: row.original_description,
        supplierTaxId: row.supplier_tax_id ?? null,
        supplierInvoiceNumber: row.supplier_invoice_number ?? null,
      });
    }
    if (parsed.data.length < pageSize) {
      return expenses;
    }
  }
}
