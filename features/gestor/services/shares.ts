import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { decimalToMinor } from "@/features/finance/money";
import { isVatTreatment, vatTreatments, movementVatTreatments } from "@/features/finance/invoice-amounts";
import { newShareToken, shareTokenHash } from "@/features/gestor/share-token";
import type { BookExpense, BookInvoice } from "@/features/taxes/aeat/libros-registro";
import { createSupabaseStatelessClient } from "@/lib/supabase/stateless";

export class ShareStoreError extends Error {}

export type ActiveShare = { createdAt: string; expiresAt: string; lastOpenedAt: string | null };

function missingTable(error: { code?: string } | null): boolean {
  return Boolean(error && (error.code === "42P01" || error.code === "PGRST205" || error.code === "PGRST202"));
}

/** The person's link still open, or null. Null too while the migration is not applied. */
export async function readActiveShare(supabase: SupabaseClient, userId: string): Promise<ActiveShare | null | "missing"> {
  const result = await supabase
    .from("gestor_shares")
    .select("created_at, expires_at, last_opened_at")
    .eq("user_id", userId)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (missingTable(result.error)) return "missing";
  if (result.error) throw new ShareStoreError("The link could not be read.");
  const row = z.object({ created_at: z.string(), expires_at: z.string(), last_opened_at: z.string().nullable() }).nullable().parse(result.data);
  return row ? { createdAt: row.created_at, expiresAt: row.expires_at, lastOpenedAt: row.last_opened_at } : null;
}

/** Closes every open link of the person. */
export async function revokeShares(supabase: SupabaseClient, userId: string) {
  const result = await supabase.from("gestor_shares").update({ revoked_at: new Date().toISOString() }).eq("user_id", userId).is("revoked_at", null);
  if (result.error) throw new ShareStoreError("The link could not be closed.");
}

/** A new link: the old ones close. The token is returned once and never stored. */
export async function createShare(supabase: SupabaseClient, userId: string): Promise<string> {
  await revokeShares(supabase, userId);
  const token = newShareToken();
  const result = await supabase.from("gestor_shares").insert({ user_id: userId, token_hash: shareTokenHash(token) });
  if (result.error) throw new ShareStoreError("The link could not be created.");
  return token;
}

export type SharedData = {
  displayName: string;
  expiresAt: string;
  invoices: (BookInvoice & { baseMinor: number; vatMinor: number; totalMinor: number })[];
  movements: (BookExpense & { withholdingPercent: number | null })[];
};

const ownerRow = z.object({ display_name: z.string(), expires_at: z.string() });
const movementRow = z.object({
  booking_date: z.string(),
  amount: z.string(),
  currency: z.string(),
  description: z.string(),
  category: z.string(),
  vat_treatment: z.enum(movementVatTreatments).nullable(),
  withholding_percent: z.number().int().nullable(),
  supplier_tax_id: z.string().nullable(),
  supplier_invoice_number: z.string().nullable(),
});
const invoiceRow = z.object({
  series: z.string(),
  number: z.number().int(),
  issue_date: z.string(),
  vat_treatment: z.string(),
  withholding_percent: z.number().int(),
  lines: z.array(z.object({ amount_minor: z.number().int(), vat_treatment: z.enum(vatTreatments).optional() }).passthrough()),
  base_minor: z.number().int(),
  vat_minor: z.number().int(),
  withholding_minor: z.number().int(),
  total_minor: z.number().int(),
  client_snapshot: z.object({ tax_id: z.string(), legal_name: z.string(), country: z.string().optional() }).passthrough(),
  rectifies_invoice_id: z.string().nullable(),
});

/** What the gestor sees, read with the public key through functions that check the token. Null for a bad link. */
export async function readSharedData(token: string): Promise<SharedData | null> {
  const client = createSupabaseStatelessClient();
  const hash = shareTokenHash(token);
  const owner = await client.rpc("gestor_share_owner", { p_token_hash: hash });
  if (owner.error) return null;
  const found = z.array(ownerRow).safeParse(owner.data ?? []);
  if (!found.success || found.data.length === 0) return null;
  const [movements, invoices] = await Promise.all([
    client.rpc("gestor_share_movements", { p_token_hash: hash }),
    client.rpc("gestor_share_invoices", { p_token_hash: hash }),
  ]);
  if (movements.error || invoices.error) throw new ShareStoreError("The shared figures could not be read.");
  const parsedMovements = z.array(movementRow).parse(movements.data ?? []);
  const parsedInvoices = z.array(invoiceRow).parse(invoices.data ?? []);
  return {
    displayName: found.data[0].display_name,
    expiresAt: found.data[0].expires_at,
    movements: parsedMovements.flatMap((row) => {
      const amountMinor = decimalToMinor(row.amount);
      return amountMinor === null
        ? []
        : [
            {
              bookingDate: row.booking_date,
              amountMinor,
              currency: row.currency,
              category: row.category,
              vatTreatment: row.vat_treatment,
              withholdingPercent: row.withholding_percent,
              description: row.description,
              supplierTaxId: row.supplier_tax_id,
              supplierInvoiceNumber: row.supplier_invoice_number,
            },
          ];
    }),
    invoices: parsedInvoices.map((row) => ({
      series: row.series,
      number: row.number,
      issueDate: row.issue_date,
      rectifying: row.rectifies_invoice_id !== null,
      client: { taxId: row.client_snapshot.tax_id, legalName: row.client_snapshot.legal_name, country: row.client_snapshot.country },
      withholdingPercent: row.withholding_percent,
      withholdingMinor: row.withholding_minor,
      // An invoice issued with one rate has it on the invoice, not on each line.
      lines: row.lines.map((line) => ({
        amountMinor: line.amount_minor,
        vatTreatment: line.vat_treatment ?? (isVatTreatment(row.vat_treatment) ? row.vat_treatment : "rate_21"),
      })),
      baseMinor: row.base_minor,
      vatMinor: row.vat_minor,
      totalMinor: row.total_minor,
    })),
  };
}
