import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { CsvTransaction } from "@/features/finance/export-format";
import { FinanceStoreError } from "@/features/finance/services/store";

const profileSchema = z.object({
  id: z.string().uuid(),
  display_name: z.string(),
  preferred_language: z.string(),
  country_of_residence: z.string(),
  tax_jurisdiction: z.string(),
  currency: z.string(),
  timezone: z.string(),
  onboarding_completed_at: z.string().nullable(),
  deletion_requested_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

const employmentSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  employer_name: z.string().nullable(),
  employment_type: z.string(),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  gross_annual_income: z.string().nullable(),
  currency: z.string(),
  is_current: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

const activitySchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  jurisdiction_code: z.string(),
  activity_type: z.string(),
  business_name: z.string().nullable(),
  activity_description: z.string(),
  registration_status: z.string(),
  registration_start_date: z.string().nullable(),
  registration_end_date: z.string().nullable(),
  vat_registered: z.boolean().nullable(),
  currency: z.string(),
  is_current: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

const accountSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  currency: z.string(),
  iban_last4: z.string().nullable(),
  csv_mapping: z.unknown().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

const importSchema = z.object({
  id: z.string().uuid(),
  account_id: z.string().uuid(),
  file_name: z.string(),
  row_count: z.number().int(),
  imported_count: z.number().int(),
  duplicate_count: z.number().int(),
  rejected_count: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
});

const transactionSchema = z.object({
  id: z.string().uuid(),
  account_id: z.string().uuid(),
  import_batch_id: z.string().uuid(),
  booking_date: z.string(),
  value_date: z.string().nullable(),
  amount: z.string(),
  currency: z.string(),
  original_description: z.string(),
  normalized_description: z.string(),
  balance_after: z.string().nullable(),
  original_row: z.record(z.string(), z.string()),
  fingerprint: z.string(),
  category: z.string(),
  category_status: z.string(),
  activity_scope: z.enum(["unreviewed", "business", "personal"]),
  vat_treatment: z.string().nullable(),
  withholding_percent: z.number().int().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

const ruleSchema = z.object({
  id: z.string().uuid(),
  match_type: z.string(),
  pattern: z.string(),
  category: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

const documentSchema = z.object({
  id: z.string().uuid(),
  transaction_id: z.string().uuid().nullable(),
  file_name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Invoicing rows are exported as stored: the columns are the user's own data, and nothing is computed from them here.
const storedRows = z.array(z.record(z.string(), z.unknown()));

export type DataExport = {
  profile: z.infer<typeof profileSchema> | null;
  employment: z.infer<typeof employmentSchema>[];
  activity: z.infer<typeof activitySchema>[];
  accounts: z.infer<typeof accountSchema>[];
  imports: z.infer<typeof importSchema>[];
  transactions: z.infer<typeof transactionSchema>[];
  rules: z.infer<typeof ruleSchema>[];
  /** The list of stored files. The files themselves are downloaded from the Documents page. */
  documents: z.infer<typeof documentSchema>[];
  /** The details printed on invoices, the clients, the invoices issued and the emails they were sent to. */
  invoicing: {
    issuer: Record<string, unknown>[];
    clients: Record<string, unknown>[];
    invoices: Record<string, unknown>[];
    emails: Record<string, unknown>[];
  };
};

function failed(error: { message: string } | null) {
  if (error) {
    throw new FinanceStoreError("The export could not be prepared.");
  }
}

const exportPageSize = 1000;

type PageResult = { data: unknown[] | null; error: { message: string } | null };

// The API returns at most 1,000 rows per request. An export must be complete, so
// long tables are read page by page in a stable order.
async function readAllPages(page: (from: number, to: number) => PromiseLike<PageResult>): Promise<PageResult> {
  const rows: unknown[] = [];
  for (let from = 0; ; from += exportPageSize) {
    const result = await page(from, from + exportPageSize - 1);
    if (result.error) {
      return { data: null, error: result.error };
    }
    const chunk = result.data ?? [];
    rows.push(...chunk);
    if (chunk.length < exportPageSize) {
      return { data: rows, error: null };
    }
  }
}

export async function readDataExport(supabase: SupabaseClient, userId: string): Promise<DataExport> {
  const [profile, employment, activity, accounts, imports, transactions, rules, documents, issuer, clients, invoices, invoiceEmails] = await Promise.all([
    supabase.from("profiles").select("id, display_name, preferred_language, country_of_residence, tax_jurisdiction, currency, timezone, onboarding_completed_at, deletion_requested_at, created_at, updated_at").eq("id", userId).maybeSingle(),
    supabase
      .from("employment_records")
      .select("id, user_id, employer_name, employment_type, start_date, end_date, gross_annual_income::text, currency, is_current, created_at, updated_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("business_activities")
      .select("id, user_id, jurisdiction_code, activity_type, business_name, activity_description, registration_status, registration_start_date, registration_end_date, vat_registered, currency, is_current, created_at, updated_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("bank_accounts")
      .select("id, name, currency, iban_last4, csv_mapping, created_at, updated_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    readAllPages((from, to) =>
      supabase
        .from("import_batches")
        .select("id, account_id, file_name, row_count, imported_count, duplicate_count, rejected_count, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    ),
    readAllPages((from, to) =>
      supabase
        .from("transactions")
        .select(
          "id, account_id, import_batch_id, booking_date, value_date, amount::text, currency, original_description, normalized_description, balance_after::text, original_row, fingerprint, category, category_status, activity_scope, vat_treatment, withholding_percent, created_at, updated_at",
        )
        .eq("user_id", userId)
        .order("booking_date", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    ),
    readAllPages((from, to) =>
      supabase
        .from("categorization_rules")
        .select("id, match_type, pattern, category, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    ),
    readAllPages((from, to) =>
      supabase
        .from("documents")
        .select("id, transaction_id, file_name, mime_type, size_bytes, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    ),
    supabase.from("invoice_issuers").select("legal_name, tax_id, address, postal_code, city, payment_note, created_at, updated_at").eq("user_id", userId),
    readAllPages((from, to) =>
      supabase
        .from("invoice_clients")
        .select("id, legal_name, tax_id, address, postal_code, city, country, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    ),
    readAllPages((from, to) =>
      supabase
        .from("invoices")
        .select(
          "id, client_id, series, number, issue_date, vat_treatment, withholding_percent, lines, base_minor, vat_minor, withholding_minor, total_minor, payable_minor, legal_note, issuer_snapshot, client_snapshot, rectifies_invoice_id, rectification_reason, transaction_id, created_at",
        )
        .eq("user_id", userId)
        .order("series", { ascending: true })
        .order("number", { ascending: true })
        .range(from, to),
    ),
    readAllPages((from, to) =>
      supabase
        .from("invoice_emails")
        .select("id, invoice_id, recipient, created_at, sent_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    ),
  ]);
  failed(profile.error);
  failed(employment.error);
  failed(activity.error);
  failed(accounts.error);
  failed(imports.error);
  failed(transactions.error);
  failed(rules.error);
  failed(documents.error);
  failed(issuer.error);
  failed(clients.error);
  failed(invoices.error);
  failed(invoiceEmails.error);

  const parsed = {
    profile: profile.data === null ? { success: true as const, data: null } : profileSchema.safeParse(profile.data),
    employment: z.array(employmentSchema).safeParse(employment.data ?? []),
    activity: z.array(activitySchema).safeParse(activity.data ?? []),
    accounts: z.array(accountSchema).safeParse(accounts.data ?? []),
    imports: z.array(importSchema).safeParse(imports.data ?? []),
    transactions: z.array(transactionSchema).safeParse(transactions.data ?? []),
    rules: z.array(ruleSchema).safeParse(rules.data ?? []),
    documents: z.array(documentSchema).safeParse(documents.data ?? []),
    issuer: storedRows.safeParse(issuer.data ?? []),
    clients: storedRows.safeParse(clients.data ?? []),
    invoices: storedRows.safeParse(invoices.data ?? []),
    invoiceEmails: storedRows.safeParse(invoiceEmails.data ?? []),
  };
  if (
    !parsed.profile.success ||
    !parsed.employment.success ||
    !parsed.activity.success ||
    !parsed.accounts.success ||
    !parsed.imports.success ||
    !parsed.transactions.success ||
    !parsed.rules.success ||
    !parsed.documents.success ||
    !parsed.issuer.success ||
    !parsed.clients.success ||
    !parsed.invoices.success ||
    !parsed.invoiceEmails.success
  ) {
    throw new FinanceStoreError("The export could not be prepared.");
  }
  return {
    profile: parsed.profile.data,
    employment: parsed.employment.data,
    activity: parsed.activity.data,
    accounts: parsed.accounts.data,
    imports: parsed.imports.data,
    transactions: parsed.transactions.data,
    rules: parsed.rules.data,
    documents: parsed.documents.data,
    invoicing: {
      issuer: parsed.issuer.data,
      clients: parsed.clients.data,
      invoices: parsed.invoices.data,
      emails: parsed.invoiceEmails.data,
    },
  };
}

export function exportTransactions(data: DataExport): CsvTransaction[] {
  return data.transactions.map((row) => ({
    account_id: row.account_id,
    booking_date: row.booking_date,
    value_date: row.value_date,
    amount: row.amount,
    currency: row.currency,
    original_description: row.original_description,
    normalized_description: row.normalized_description,
    balance_after: row.balance_after,
    category: row.category,
    category_status: row.category_status,
    activity_scope: row.activity_scope,
    vat_treatment: row.vat_treatment,
    withholding_percent: row.withholding_percent === null ? null : String(row.withholding_percent),
    fingerprint: row.fingerprint,
  }));
}
