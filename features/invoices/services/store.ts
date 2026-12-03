import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { vatTreatments, type VatTreatment } from "@/features/finance/invoice-amounts";
import type { InvoiceTotals, InvoiceVatTreatment } from "@/features/invoices/amounts";
import type { Inflow } from "@/features/invoices/payments";
import type { ClientInput, IssuerInput } from "@/features/invoices/schema";
import { decimalToMinor } from "@/features/finance/money";

export type InvoiceFailure = "read" | "save" | "client" | "date" | "duplicate" | "missing" | "taken";

export class InvoiceStoreError extends Error {
  constructor(public readonly reason: InvoiceFailure) {
    super(`Invoice store: ${reason}`);
    this.name = "InvoiceStoreError";
  }
}

export type Issuer = IssuerInput;
export type InvoiceClient = ClientInput & { id: string };

const issuerRow = z.object({
  legal_name: z.string(),
  tax_id: z.string(),
  address: z.string(),
  postal_code: z.string(),
  city: z.string(),
  payment_note: z.string(),
});

const clientRow = z.object({
  id: z.string().uuid(),
  legal_name: z.string(),
  tax_id: z.string(),
  address: z.string(),
  postal_code: z.string(),
  city: z.string(),
  country: z.string(),
});

const partySnapshot = z.object({
  legal_name: z.string(),
  tax_id: z.string(),
  address: z.string(),
  postal_code: z.string(),
  city: z.string(),
  country: z.string().optional(),
  payment_note: z.string().optional(),
});

const lineRow = z.object({
  description: z.string(),
  quantity_hundredths: z.number().int().positive(),
  // Negative on a rectifying invoice.
  unit_minor: z.number().int(),
  amount_minor: z.number().int(),
  // Missing on invoices issued when an invoice had one rate: the rate of the invoice applies.
  vat_treatment: z.enum(vatTreatments).optional(),
});

const invoiceRow = z.object({
  id: z.string().uuid(),
  series: z.string(),
  number: z.number().int().positive(),
  issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  vat_treatment: z.enum([...vatTreatments, "mixed"]),
  withholding_percent: z.number().int(),
  lines: z.array(lineRow),
  base_minor: z.number().int(),
  vat_minor: z.number().int(),
  withholding_minor: z.number().int(),
  total_minor: z.number().int(),
  payable_minor: z.number().int(),
  legal_note: z.string(),
  issuer_snapshot: partySnapshot,
  client_snapshot: partySnapshot,
  rectifies_invoice_id: z.string().uuid().nullable(),
  rectification_reason: z.string(),
  transaction_id: z.string().uuid().nullable(),
});

export type InvoiceRecord = {
  id: string;
  series: string;
  number: number;
  issueDate: string;
  vatTreatment: InvoiceVatTreatment;
  withholdingPercent: number;
  lines: { description: string; quantityHundredths: number; unitMinor: number; amountMinor: number; vatTreatment: VatTreatment }[];
  baseMinor: number;
  vatMinor: number;
  withholdingMinor: number;
  totalMinor: number;
  payableMinor: number;
  legalNote: string;
  issuer: z.infer<typeof partySnapshot>;
  client: z.infer<typeof partySnapshot>;
  /** Set on a rectifying invoice: the invoice it corrects, and why. */
  rectifiesInvoiceId: string | null;
  rectificationReason: string;
  /** The bank movement that paid it, when the user linked one. */
  transactionId: string | null;
};

const invoiceColumns =
  "id, series, number, issue_date, vat_treatment, withholding_percent, lines, base_minor, vat_minor, withholding_minor, total_minor, payable_minor, legal_note, issuer_snapshot, client_snapshot, rectifies_invoice_id, rectification_reason, transaction_id";

function toInvoice(row: z.infer<typeof invoiceRow>): InvoiceRecord {
  return {
    id: row.id,
    series: row.series,
    number: row.number,
    issueDate: row.issue_date,
    vatTreatment: row.vat_treatment,
    withholdingPercent: row.withholding_percent,
    lines: row.lines.map((line) => ({
      description: line.description,
      quantityHundredths: line.quantity_hundredths,
      unitMinor: line.unit_minor,
      amountMinor: line.amount_minor,
      vatTreatment: line.vat_treatment ?? (row.vat_treatment === "mixed" ? "no_vat" : row.vat_treatment),
    })),
    baseMinor: row.base_minor,
    vatMinor: row.vat_minor,
    withholdingMinor: row.withholding_minor,
    totalMinor: row.total_minor,
    payableMinor: row.payable_minor,
    legalNote: row.legal_note,
    issuer: row.issuer_snapshot,
    client: row.client_snapshot,
    rectifiesInvoiceId: row.rectifies_invoice_id,
    rectificationReason: row.rectification_reason,
    transactionId: row.transaction_id,
  };
}

export async function readIssuer(supabase: SupabaseClient, userId: string): Promise<Issuer | null> {
  const result = await supabase.from("invoice_issuers").select("legal_name, tax_id, address, postal_code, city, payment_note").eq("user_id", userId).maybeSingle();
  if (result.error) {
    throw new InvoiceStoreError("read");
  }
  if (!result.data) {
    return null;
  }
  const row = issuerRow.safeParse(result.data);
  if (!row.success) {
    throw new InvoiceStoreError("read");
  }
  return {
    legalName: row.data.legal_name,
    taxId: row.data.tax_id,
    address: row.data.address,
    postalCode: row.data.postal_code,
    city: row.data.city,
    paymentNote: row.data.payment_note,
  };
}

export async function saveIssuer(supabase: SupabaseClient, userId: string, issuer: IssuerInput): Promise<void> {
  const result = await supabase
    .from("invoice_issuers")
    .upsert(
      {
        user_id: userId,
        legal_name: issuer.legalName,
        tax_id: issuer.taxId,
        address: issuer.address,
        postal_code: issuer.postalCode,
        city: issuer.city,
        payment_note: issuer.paymentNote,
      },
      { onConflict: "user_id" },
    )
    .select("user_id");
  if (result.error || (result.data ?? []).length !== 1) {
    throw new InvoiceStoreError("save");
  }
}

export async function listClients(supabase: SupabaseClient, userId: string): Promise<InvoiceClient[]> {
  const result = await supabase
    .from("invoice_clients")
    .select("id, legal_name, tax_id, address, postal_code, city, country")
    .eq("user_id", userId)
    .order("legal_name", { ascending: true })
    .limit(500);
  const rows = z.array(clientRow).safeParse(result.data ?? []);
  if (result.error || !rows.success) {
    throw new InvoiceStoreError("read");
  }
  return rows.data.map((row) => ({
    id: row.id,
    legalName: row.legal_name,
    taxId: row.tax_id,
    address: row.address,
    postalCode: row.postal_code,
    city: row.city,
    country: row.country,
  }));
}

export async function createClient(supabase: SupabaseClient, userId: string, client: ClientInput): Promise<void> {
  const result = await supabase
    .from("invoice_clients")
    .insert({
      user_id: userId,
      legal_name: client.legalName,
      tax_id: client.taxId,
      address: client.address,
      postal_code: client.postalCode,
      city: client.city,
      country: client.country,
    })
    .select("id");
  if (result.error) {
    // 23505: this user already has a client with that tax id.
    throw new InvoiceStoreError(result.error.code === "23505" ? "duplicate" : "save");
  }
}

export async function deleteClient(supabase: SupabaseClient, userId: string, clientId: string): Promise<void> {
  const result = await supabase.from("invoice_clients").delete().eq("id", clientId).eq("user_id", userId).select("id");
  if (result.error || (result.data ?? []).length !== 1) {
    throw new InvoiceStoreError("save");
  }
}

export async function listInvoices(supabase: SupabaseClient, userId: string): Promise<InvoiceRecord[]> {
  const result = await supabase
    .from("invoices")
    .select(invoiceColumns)
    .eq("user_id", userId)
    .order("series", { ascending: false })
    .order("number", { ascending: false })
    .limit(500);
  const rows = z.array(invoiceRow).safeParse(result.data ?? []);
  if (result.error || !rows.success) {
    throw new InvoiceStoreError("read");
  }
  return rows.data.map(toInvoice);
}

export async function readInvoice(supabase: SupabaseClient, userId: string, invoiceId: string): Promise<InvoiceRecord | null> {
  const result = await supabase.from("invoices").select(invoiceColumns).eq("user_id", userId).eq("id", invoiceId).maybeSingle();
  if (result.error) {
    throw new InvoiceStoreError("read");
  }
  if (!result.data) {
    return null;
  }
  const row = invoiceRow.safeParse(result.data);
  if (!row.success) {
    throw new InvoiceStoreError("read");
  }
  return toInvoice(row.data);
}

/** The rectifying invoices issued against one invoice, oldest first. */
export async function listRectifications(supabase: SupabaseClient, userId: string, invoiceId: string): Promise<InvoiceRecord[]> {
  const result = await supabase
    .from("invoices")
    .select(invoiceColumns)
    .eq("user_id", userId)
    .eq("rectifies_invoice_id", invoiceId)
    .order("series", { ascending: true })
    .order("number", { ascending: true })
    .limit(100);
  const rows = z.array(invoiceRow).safeParse(result.data ?? []);
  if (result.error || !rows.success) {
    throw new InvoiceStoreError("read");
  }
  return rows.data.map(toInvoice);
}

function linesPayload(totals: InvoiceTotals) {
  return totals.lines.map((line) => ({
    description: line.description,
    quantity_hundredths: line.quantityHundredths,
    unit_minor: line.unitMinor,
    amount_minor: line.amountMinor,
    vat_treatment: line.vatTreatment,
  }));
}

function issuerPayload(issuer: Issuer) {
  return {
    legal_name: issuer.legalName,
    tax_id: issuer.taxId,
    address: issuer.address,
    postal_code: issuer.postalCode,
    city: issuer.city,
    payment_note: issuer.paymentNote,
  };
}

function issuedId(result: { error: { code?: string } | null; data: unknown }): string {
  if (result.error) {
    const code = result.error.code;
    throw new InvoiceStoreError(code === "P0003" ? "date" : code === "P0002" ? "client" : "save");
  }
  const id = z.string().uuid().safeParse(result.data);
  if (!id.success) {
    throw new InvoiceStoreError("save");
  }
  return id.data;
}

/**
 * Issues a rectifying invoice against one of the user's invoices. The database takes the client
 * and the withholding percentage from that invoice, and assigns the number in the R series.
 * Reason "client" here means the invoice to rectify was not found.
 */
export async function issueRectifyingInvoice(
  supabase: SupabaseClient,
  input: { originalId: string; issuer: Issuer; issueDate: string; reason: string; totals: InvoiceTotals; legalNote: string },
): Promise<string> {
  const result = await supabase.rpc("issue_rectifying_invoice", {
    p_original_id: input.originalId,
    p_issue_date: input.issueDate,
    p_reason: input.reason,
    p_vat_treatment: input.totals.vatTreatment,
    p_lines: linesPayload(input.totals),
    p_base_minor: input.totals.baseMinor,
    p_vat_minor: input.totals.vatMinor,
    p_withholding_minor: input.totals.withholdingMinor,
    p_legal_note: input.legalNote,
    p_issuer_snapshot: issuerPayload(input.issuer),
  });
  return issuedId(result);
}

/** Issues the invoice with the next number of its series. The database assigns the number. */
export async function issueInvoice(
  supabase: SupabaseClient,
  input: {
    client: InvoiceClient;
    issuer: Issuer;
    issueDate: string;
    totals: InvoiceTotals;
    legalNote: string;
  },
): Promise<string> {
  const result = await supabase.rpc("issue_invoice", {
    p_client_id: input.client.id,
    p_issue_date: input.issueDate,
    p_vat_treatment: input.totals.vatTreatment,
    p_withholding_percent: input.totals.withholdingPercent,
    p_lines: linesPayload(input.totals),
    p_base_minor: input.totals.baseMinor,
    p_vat_minor: input.totals.vatMinor,
    p_withholding_minor: input.totals.withholdingMinor,
    p_legal_note: input.legalNote,
    p_issuer_snapshot: issuerPayload(input.issuer),
    p_client_snapshot: {
      legal_name: input.client.legalName,
      tax_id: input.client.taxId,
      address: input.client.address,
      postal_code: input.client.postalCode,
      city: input.client.city,
      country: input.client.country,
    },
  });
  return issuedId(result);
}

const inflowRow = z.object({
  id: z.string().uuid(),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: z.string(),
  original_description: z.string(),
});

function toInflows(data: unknown): Inflow[] {
  const rows = z.array(inflowRow).safeParse(data ?? []);
  if (!rows.success) {
    throw new InvoiceStoreError("read");
  }
  return rows.data.map((row) => {
    const amountMinor = decimalToMinor(row.amount);
    if (amountMinor === null) {
      throw new InvoiceStoreError("read");
    }
    return { id: row.id, bookingDate: row.booking_date, amountMinor, description: row.original_description };
  });
}

const inflowColumns = "id, booking_date, amount::text, original_description";

/** Money received since a date, newest first. The candidates for the invoices issued since then. */
export async function listInflowsSince(supabase: SupabaseClient, userId: string, from: string): Promise<Inflow[]> {
  const result = await supabase
    .from("transactions")
    .select(inflowColumns)
    .eq("user_id", userId)
    .gt("amount", 0)
    .gte("booking_date", from)
    .order("booking_date", { ascending: false })
    .order("id", { ascending: false })
    .limit(1000);
  if (result.error) {
    throw new InvoiceStoreError("read");
  }
  return toInflows(result.data);
}

/** The movements linked to invoices, by id. */
export async function readInflows(supabase: SupabaseClient, userId: string, transactionIds: readonly string[]): Promise<Map<string, Inflow>> {
  const found = new Map<string, Inflow>();
  if (transactionIds.length === 0) {
    return found;
  }
  const result = await supabase.from("transactions").select(inflowColumns).eq("user_id", userId).in("id", [...transactionIds]);
  if (result.error) {
    throw new InvoiceStoreError("read");
  }
  for (const inflow of toInflows(result.data)) {
    found.set(inflow.id, inflow);
  }
  return found;
}

/**
 * Links an invoice to the movement that paid it, or removes the link with null.
 * The database checks the owner, the amount to the cent and the date. False when it refuses.
 */
export async function setInvoiceTransaction(supabase: SupabaseClient, invoiceId: string, transactionId: string | null): Promise<boolean> {
  const result = await supabase.rpc("set_invoice_transaction", { p_invoice_id: invoiceId, p_transaction_id: transactionId });
  if (result.error) {
    // 23505: that movement already pays another invoice.
    throw new InvoiceStoreError(result.error.code === "23505" ? "taken" : "save");
  }
  return result.data === true;
}

export type InvoiceEmailRecord = { recipient: string; sentAt: string };

/** The times this invoice was sent by email, newest first. */
export async function listInvoiceEmails(supabase: SupabaseClient, userId: string, invoiceId: string): Promise<InvoiceEmailRecord[]> {
  const result = await supabase
    .from("invoice_emails")
    .select("recipient, sent_at")
    .eq("user_id", userId)
    .eq("invoice_id", invoiceId)
    .not("sent_at", "is", null)
    .order("sent_at", { ascending: false })
    .limit(10);
  const rows = z.array(z.object({ recipient: z.string(), sent_at: z.string() })).safeParse(result.data ?? []);
  if (result.error || !rows.success) {
    throw new InvoiceStoreError("read");
  }
  return rows.data.map((row) => ({ recipient: row.recipient, sentAt: row.sent_at }));
}

/** Books one sending. Null when the invoice is not the user's or a daily limit is reached. */
export async function recordInvoiceEmail(supabase: SupabaseClient, invoiceId: string, recipient: string): Promise<string | null> {
  const result = await supabase.rpc("record_invoice_email", { p_invoice_id: invoiceId, p_recipient: recipient });
  if (result.error) {
    throw new InvoiceStoreError("save");
  }
  const id = z.string().uuid().nullable().safeParse(result.data);
  if (!id.success) {
    throw new InvoiceStoreError("save");
  }
  return id.data;
}

export async function markInvoiceEmailSent(supabase: SupabaseClient, emailId: string): Promise<void> {
  const result = await supabase.rpc("mark_invoice_email_sent", { p_email_id: emailId });
  if (result.error) {
    throw new InvoiceStoreError("save");
  }
}

/** True when the invoice was the last of its series and is now deleted. */
export async function deleteLastInvoice(supabase: SupabaseClient, invoiceId: string): Promise<boolean> {
  const result = await supabase.rpc("delete_last_invoice", { p_invoice_id: invoiceId });
  if (result.error) {
    throw new InvoiceStoreError("save");
  }
  return result.data === true;
}
