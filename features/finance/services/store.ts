import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { AcceptedCsvRow, RejectedCsvRow } from "@/features/finance/csv/rows";
import type { ColumnMapping } from "@/features/finance/csv/mapping";
import { isAssignableCategory } from "@/features/finance/categories";
import { decimalToMinor, minorToDecimal } from "@/features/finance/money";
import { normalizeDescription } from "@/features/finance/csv/normalize";
import { transactionFingerprint } from "@/features/finance/csv/fingerprint";
import type { ManualExpense } from "@/features/finance/manual-expense";
import type { ActivityRow } from "@/features/activity/monthly";
import { categorize, containsLikeFilter, rulePatternFromDescription, type UserCategorizationRule } from "@/features/finance/rules";
import { summarizeBusinessTotals, type BusinessPeriodSummary } from "@/features/finance/business-totals";
import type { ReviewQueue } from "@/features/finance/review-queue";
import { transactionImportUpsert } from "@/features/finance/import-scope";
import {
  summarizeBusinessInvoices,
  movementVatTreatments,
  type BusinessInvoiceRow,
  type BusinessInvoiceSummary,
  type MovementVatTreatment,
} from "@/features/finance/invoice-amounts";
import { totalsByCurrency, type CurrencyTotals, type TotalSourceLine } from "@/features/finance/totals";
import { suggestModelo130, type Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import {
  bankAccountRowSchema,
  batchCounters,
  categorizationRuleRowSchema,
  importBatchRowSchema,
  transactionInsertSchema,
  transactionPageSize,
  transactionRowSchema,
  type ActivityScope,
  type CreateAccountInput,
  type TransactionQuery,
} from "@/features/finance/schema";

export class FinanceStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FinanceStoreError";
  }
}

export type BankAccountRecord = {
  id: string;
  name: string;
  currency: string;
  ibanLast4: string | null;
  mapping: unknown;
};

export type ImportBatchRecord = {
  id: string;
  accountId: string;
  fileName: string;
  rowCount: number;
  importedCount: number;
  duplicateCount: number;
  rejectedCount: number;
  createdAt: string;
};

export type TransactionRecord = {
  id: string;
  accountId: string;
  importBatchId: string;
  bookingDate: string;
  amountMinor: number;
  currency: string;
  description: string;
  category: string;
  categoryStatus: "uncategorized" | "suggested" | "confirmed";
  activityScope: ActivityScope;
  vatTreatment: MovementVatTreatment | null;
  withholdingPercent: number | null;
};

export type CategorizationRuleRecord = {
  id: string;
  pattern: string;
  category: string;
  createdAt: string;
};

export type TransactionList = {
  items: TransactionRecord[];
  page: number;
  pageSize: number;
  total: number;
};

export type ImportSummary = {
  importedCount: number;
  duplicateCount: number;
  rejectedCount: number;
};

const insertChunkSize = 200;

function publicError(error: unknown, fallback: string): FinanceStoreError {
  const code = error && typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code : "";
  if (code === "42P01" || code === "PGRST205") {
    return new FinanceStoreError(
      "The development database is missing the finance tables. Apply the Sprint 3 migration to the development Supabase project.",
    );
  }
  if (code === "42501" || code === "PGRST301") {
    return new FinanceStoreError("You do not have permission to change this record.");
  }
  if (code === "42883" || code === "PGRST202") {
    return new FinanceStoreError(
      "The development database is missing the totals function. Apply the Sprint 3 migration to the development Supabase project.",
    );
  }
  return new FinanceStoreError(fallback);
}

function raise(error: { message: string } | null, fallback: string) {
  if (error) {
    throw publicError(error, fallback);
  }
}

function toAccount(row: z.infer<typeof bankAccountRowSchema>): BankAccountRecord {
  return {
    id: row.id,
    name: row.name,
    currency: row.currency,
    ibanLast4: row.iban_last4,
    mapping: row.csv_mapping,
  };
}

export async function listBankAccounts(supabase: SupabaseClient, userId: string): Promise<BankAccountRecord[]> {
  const result = await supabase
    .from("bank_accounts")
    .select("id, name, currency, iban_last4, csv_mapping")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  raise(result.error, "The accounts could not be read.");
  const rows = z.array(bankAccountRowSchema).safeParse(result.data ?? []);
  if (!rows.success) {
    throw new FinanceStoreError("The accounts could not be read.");
  }
  return rows.data.map(toAccount);
}

export async function createBankAccount(
  supabase: SupabaseClient,
  userId: string,
  input: CreateAccountInput,
): Promise<BankAccountRecord> {
  const result = await supabase
    .from("bank_accounts")
    .insert({
      user_id: userId,
      name: input.name,
      currency: input.currency,
      iban_last4: input.ibanLast4 === "" ? null : input.ibanLast4,
    })
    .select("id, name, currency, iban_last4, csv_mapping")
    .single();
  raise(result.error, "The account could not be saved.");
  const row = bankAccountRowSchema.safeParse(result.data);
  if (!row.success) {
    throw new FinanceStoreError("The account could not be saved.");
  }
  return toAccount(row.data);
}

export async function listImportBatches(supabase: SupabaseClient, userId: string): Promise<ImportBatchRecord[]> {
  const result = await supabase
    .from("import_batches")
    .select("id, account_id, file_name, row_count, imported_count, duplicate_count, rejected_count, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  raise(result.error, "The imports could not be read.");
  const rows = z.array(importBatchRowSchema).safeParse(result.data ?? []);
  if (!rows.success) {
    throw new FinanceStoreError("The imports could not be read.");
  }
  return rows.data.map((row) => ({
    id: row.id,
    accountId: row.account_id,
    fileName: row.file_name,
    rowCount: row.row_count,
    importedCount: row.imported_count,
    duplicateCount: row.duplicate_count,
    rejectedCount: row.rejected_count,
    createdAt: row.created_at,
  }));
}

export async function listTransactions(
  supabase: SupabaseClient,
  userId: string,
  query: TransactionQuery,
): Promise<TransactionList> {
  const page = query.page;
  const from = (page - 1) * transactionPageSize;
  let request = supabase
    .from("transactions")
    // numeric is cast to text: PostgREST otherwise returns a JSON number, and money must not pass through a float.
    .select(
      "id, account_id, import_batch_id, booking_date, amount::text, currency, original_description, category, category_status, activity_scope, vat_treatment, withholding_percent",
      { count: "exact" },
    )
    .eq("user_id", userId)
    .order("booking_date", { ascending: false })
    .order("id", { ascending: false });
  if (query.uncategorizedOnly) {
    request = request.eq("category", "uncategorized");
  } else if (query.category) {
    request = request.eq("category", query.category);
  }
  if (query.accountId) {
    request = request.eq("account_id", query.accountId);
  }
  if (query.from) {
    request = request.gte("booking_date", query.from);
  }
  if (query.to) {
    request = request.lte("booking_date", query.to);
  }
  if (query.search) {
    const pattern = `"%${query.search}%"`;
    request = request.or(`original_description.ilike.${pattern},normalized_description.ilike.${pattern}`);
  }
  if (query.scope) {
    request = request.eq("activity_scope", query.scope);
  }
  if (query.missingVatOnly) {
    request = request.is("vat_treatment", null);
  }
  const result = await request.range(from, from + transactionPageSize - 1);
  raise(result.error, "The transactions could not be read.");
  const rows = z.array(transactionRowSchema).safeParse(result.data ?? []);
  if (!rows.success || typeof result.count !== "number") {
    throw new FinanceStoreError("The transactions could not be read.");
  }
  return {
    page,
    pageSize: transactionPageSize,
    total: result.count,
    items: rows.data.map((row) => {
      const amountMinor = decimalToMinor(row.amount);
      if (amountMinor === null) {
        throw new FinanceStoreError("The transactions could not be read.");
      }
      return {
        id: row.id,
        accountId: row.account_id,
        importBatchId: row.import_batch_id,
        bookingDate: row.booking_date,
        amountMinor,
        currency: row.currency,
        description: row.original_description,
        category: row.category,
        categoryStatus: row.category_status,
        activityScope: row.activity_scope,
        vatTreatment: row.vat_treatment,
        withholdingPercent: row.withholding_percent,
      };
    }),
  };
}

export async function listCategorizationRules(supabase: SupabaseClient, userId: string): Promise<CategorizationRuleRecord[]> {
  const result = await supabase
    .from("categorization_rules")
    .select("id, pattern, category, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  raise(result.error, "The rules could not be read.");
  const rows = z.array(categorizationRuleRowSchema).safeParse(result.data ?? []);
  if (!rows.success) {
    throw new FinanceStoreError("The rules could not be read.");
  }
  return rows.data.map((row) => ({
    id: row.id,
    pattern: row.pattern,
    category: row.category,
    createdAt: row.created_at,
  }));
}

const totalLineSchema = z.object({
  category: z.string(),
  currency: z.string(),
  total: z.string(),
  movements: z.union([z.number(), z.string()]),
});

function movementCount(value: number | string): number | null {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }
  if (!/^\d+$/.test(value)) {
    return null;
  }
  let count = 0;
  for (const char of value) {
    count = count * 10 + (char.charCodeAt(0) - 48);
    if (!Number.isSafeInteger(count)) {
      return null;
    }
  }
  return count;
}

export async function readTransactionTotals(supabase: SupabaseClient, from: string, to: string): Promise<CurrencyTotals[]> {
  const result = await supabase.rpc("transaction_totals", { p_from: from, p_to: to });
  raise(result.error, "The totals could not be read.");
  const rows = z.array(totalLineSchema).safeParse(result.data ?? []);
  if (!rows.success) {
    throw new FinanceStoreError("The totals could not be read.");
  }
  const lines: TotalSourceLine[] = [];
  for (const row of rows.data) {
    const movements = movementCount(row.movements);
    if (movements === null) {
      throw new FinanceStoreError("The totals could not be read.");
    }
    lines.push({ category: row.category, currency: row.currency, total: row.total, movements });
  }
  const totals = totalsByCurrency(lines);
  if (!totals) {
    throw new FinanceStoreError("The totals could not be read.");
  }
  return totals;
}

export async function readBusinessPeriodTotals(supabase: SupabaseClient, userId: string): Promise<BusinessPeriodSummary> {
  const period = { from: "2026-01-01", to: "2026-12-31" } as const;
  const [totals, unreviewed] = await Promise.all([
    supabase.rpc("business_transaction_totals", { p_from: period.from, p_to: period.to }),
    supabase
      .from("transactions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("activity_scope", "unreviewed")
      .gte("booking_date", period.from)
      .lte("booking_date", period.to),
  ]);
  if (totals.error && (totals.error.code === "42883" || totals.error.code === "PGRST202")) {
    throw new FinanceStoreError(
      "The development database is missing the business totals function. Apply the Sprint 5D migration to the development Supabase project.",
    );
  }
  raise(totals.error, "The business totals could not be read.");
  raise(unreviewed.error, "The business totals could not be read.");
  const rows = z.array(totalLineSchema).safeParse(totals.data ?? []);
  if (!rows.success || typeof unreviewed.count !== "number") {
    throw new FinanceStoreError("The business totals could not be read.");
  }
  const lines: TotalSourceLine[] = [];
  for (const row of rows.data) {
    const movements = movementCount(row.movements);
    if (movements === null) {
      throw new FinanceStoreError("The business totals could not be read.");
    }
    lines.push({ category: row.category, currency: row.currency, total: row.total, movements });
  }
  const summary = summarizeBusinessTotals(lines, unreviewed.count);
  if (!summary) {
    throw new FinanceStoreError("The business totals could not be read.");
  }
  return summary;
}

/**
 * The three counts the Transactions screen leads with: what still keeps a movement
 * out of the estimates. Three head counts, so no row is read.
 */
export async function readReviewQueue(supabase: SupabaseClient, userId: string): Promise<ReviewQueue> {
  const base = () => supabase.from("transactions").select("id", { count: "exact", head: true }).eq("user_id", userId);
  const [uncategorized, unreviewed, missingVat] = await Promise.all([
    base().eq("category", "uncategorized"),
    base().eq("activity_scope", "unreviewed"),
    base().eq("activity_scope", "business").is("vat_treatment", null),
  ]);
  for (const result of [uncategorized, unreviewed, missingVat]) {
    raise(result.error, "The movements left to review could not be counted.");
    if (typeof result.count !== "number") {
      throw new FinanceStoreError("The movements left to review could not be counted.");
    }
  }
  return {
    uncategorized: uncategorized.count ?? 0,
    unreviewed: unreviewed.count ?? 0,
    missingVat: missingVat.count ?? 0,
  };
}

async function userRulesForImport(supabase: SupabaseClient, userId: string): Promise<UserCategorizationRule[]> {
  const rules = await listCategorizationRules(supabase, userId);
  return rules.map((rule) => ({ pattern: rule.pattern, category: rule.category }));
}

async function removeBatch(supabase: SupabaseClient, userId: string, batchId: string) {
  await supabase.from("import_batches").delete().eq("id", batchId).eq("user_id", userId);
}

export async function importAccountCsv(
  supabase: SupabaseClient,
  input: {
    userId: string;
    accountId: string;
    fileName: string;
    /** Null for a bank connection: the account keeps its CSV mapping. */
    mapping: ColumnMapping | null;
    accepted: AcceptedCsvRow[];
    rejected: RejectedCsvRow[];
  },
): Promise<ImportSummary> {
  const account = await supabase
    .from("bank_accounts")
    .select("id, currency")
    .eq("id", input.accountId)
    .eq("user_id", input.userId)
    .maybeSingle();
  raise(account.error, "The account could not be found.");
  const accountRow = z
    .object({ id: z.string().uuid(), currency: z.string().regex(/^[A-Z]{3}$/) })
    .safeParse(account.data);
  if (!accountRow.success) {
    throw new FinanceStoreError("The account could not be found.");
  }
  const userRules = await userRulesForImport(supabase, input.userId);

  const created = await supabase
    .from("import_batches")
    .insert({
      user_id: input.userId,
      account_id: accountRow.data.id,
      file_name: input.fileName,
      row_count: 0,
      imported_count: 0,
      duplicate_count: 0,
      rejected_count: 0,
    })
    .select("id")
    .single();
  raise(created.error, "The import could not be saved.");
  const batch = z.object({ id: z.string().uuid() }).safeParse(created.data);
  if (!batch.success) {
    throw new FinanceStoreError("The import could not be saved.");
  }
  const batchId = batch.data.id;

  try {
    const rows = input.accepted.map((row) => {
      const category = categorize(row.normalizedDescription, row.amountMinor, userRules);
      return transactionInsertSchema.parse({
        user_id: input.userId,
        account_id: accountRow.data.id,
        import_batch_id: batchId,
        booking_date: row.bookingDate,
        value_date: row.valueDate,
        amount: minorToDecimal(row.amountMinor),
        currency: accountRow.data.currency,
        original_description: row.originalDescription,
        normalized_description: row.normalizedDescription,
        balance_after: row.balanceMinor === null ? null : minorToDecimal(row.balanceMinor),
        original_row: row.raw,
        fingerprint: row.fingerprint,
        category,
        category_status: category === "uncategorized" ? "uncategorized" : "suggested",
      });
    });

    for (let index = 0; index < rows.length; index += insertChunkSize) {
      const chunk = rows.slice(index, index + insertChunkSize);
      const inserted = await supabase.from("transactions").upsert(chunk, transactionImportUpsert);
      raise(inserted.error, "The import could not be saved.");
    }

    const counted = await supabase
      .from("transactions")
      .select("id", { count: "exact", head: true })
      .eq("import_batch_id", batchId)
      .eq("user_id", input.userId);
    raise(counted.error, "The import could not be saved.");
    if (typeof counted.count !== "number") {
      throw new FinanceStoreError("The import could not be saved.");
    }

    const counts = batchCounters(input.accepted.length, input.rejected.length, counted.count);
    const updated = await supabase
      .from("import_batches")
      .update({
        row_count: counts.rowCount,
        imported_count: counts.importedCount,
        duplicate_count: counts.duplicateCount,
        rejected_count: counts.rejectedCount,
      })
      .eq("id", batchId)
      .eq("user_id", input.userId);
    raise(updated.error, "The import could not be saved.");

    if (input.mapping) {
      const mapped = await supabase
        .from("bank_accounts")
        .update({ csv_mapping: input.mapping })
        .eq("id", accountRow.data.id)
        .eq("user_id", input.userId);
      raise(mapped.error, "The import could not be saved.");
    }

    return {
      importedCount: counts.importedCount,
      duplicateCount: counts.duplicateCount,
      rejectedCount: counts.rejectedCount,
    };
  } catch (error) {
    await removeBatch(supabase, input.userId, batchId);
    if (error instanceof FinanceStoreError) {
      throw error;
    }
    throw publicError(error, "The import could not be saved.");
  }
}

export async function updateTransactionCategory(
  supabase: SupabaseClient,
  userId: string,
  input: { transactionId: string; category: string; applySimilar: boolean },
) {
  if (!isAssignableCategory(input.category)) {
    throw new FinanceStoreError("Choose a category.");
  }
  const existing = await supabase
    .from("transactions")
    .select("id, normalized_description")
    .eq("id", input.transactionId)
    .eq("user_id", userId)
    .maybeSingle();
  raise(existing.error, "The category could not be saved.");
  const row = z.object({ id: z.string().uuid(), normalized_description: z.string() }).safeParse(existing.data);
  if (!row.success) {
    throw new FinanceStoreError("The category could not be saved.");
  }

  const pattern = input.applySimilar ? rulePatternFromDescription(row.data.normalized_description) : null;
  if (input.applySimilar && !pattern) {
    throw new FinanceStoreError("The rule could not be saved.");
  }
  if (pattern) {
    const saved = await supabase.from("categorization_rules").upsert(
      {
        user_id: userId,
        match_type: "contains",
        pattern,
        category: input.category,
      },
      { onConflict: "user_id,match_type,pattern", defaultToNull: false },
    );
    raise(saved.error, "The rule could not be saved.");
  }

  const updated = await supabase
    .from("transactions")
    .update({ category: input.category, category_status: "confirmed" })
    .eq("id", row.data.id)
    .eq("user_id", userId)
    .select("id");
  raise(updated.error, "The category could not be saved.");
  const savedRow = z.array(z.object({ id: z.string().uuid() })).safeParse(updated.data ?? []);
  if (!savedRow.success || savedRow.data.length === 0) {
    throw new FinanceStoreError("The category could not be saved.");
  }

  if (!pattern) {
    return;
  }
  const similar = await supabase
    .from("transactions")
    .update({ category: input.category, category_status: "suggested" })
    .eq("user_id", userId)
    .ilike("normalized_description", containsLikeFilter(pattern))
    .neq("category_status", "confirmed")
    .neq("id", row.data.id);
  raise(similar.error, "The category could not be saved.");
}

export async function deleteCategorizationRule(supabase: SupabaseClient, userId: string, ruleId: string) {
  const removed = await supabase.from("categorization_rules").delete().eq("id", ruleId).eq("user_id", userId).select("id");
  raise(removed.error, "The rule could not be deleted.");
  const rows = z.array(z.object({ id: z.string().uuid() })).safeParse(removed.data ?? []);
  if (!rows.success || rows.data.length === 0) {
    throw new FinanceStoreError("The rule could not be deleted.");
  }
}

export async function updateTransactionActivityScope(
  supabase: SupabaseClient,
  userId: string,
  input: { transactionId: string; activityScope: ActivityScope },
) {
  // Only a business movement carries tax details. Leaving business clears them.
  const change =
    input.activityScope === "business"
      ? { activity_scope: input.activityScope }
      : { activity_scope: input.activityScope, vat_treatment: null, withholding_percent: null };
  const updated = await supabase
    .from("transactions")
    .update(change)
    .eq("id", input.transactionId)
    .eq("user_id", userId)
    .select("id");
  raise(updated.error, "The activity could not be saved.");
  const rows = z.array(z.object({ id: z.string().uuid() })).safeParse(updated.data ?? []);
  if (!rows.success || rows.data.length === 0) {
    throw new FinanceStoreError("The activity could not be saved.");
  }
}

export async function updateTransactionTaxDetails(
  supabase: SupabaseClient,
  userId: string,
  input: { transactionId: string; vatTreatment: MovementVatTreatment; withholdingPercent: number | null },
) {
  const updated = await supabase
    .from("transactions")
    .update({ vat_treatment: input.vatTreatment, withholding_percent: input.withholdingPercent })
    .eq("id", input.transactionId)
    .eq("user_id", userId)
    .eq("activity_scope", "business")
    .select("id");
  raise(updated.error, "The VAT details could not be saved.");
  const rows = z.array(z.object({ id: z.string().uuid() })).safeParse(updated.data ?? []);
  if (!rows.success || rows.data.length === 0) {
    throw new FinanceStoreError("The VAT details could not be saved.");
  }
}

const businessInvoiceRowSchema = z.object({
  id: z.string(),
  amount: z.string(),
  currency: z.string(),
  category: z.string(),
  vat_treatment: z.enum(movementVatTreatments).nullable(),
  withholding_percent: z.number().int().nullable(),
});

const businessInvoicePageSize = 1000;

const yearMovementRowSchema = z.object({
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: z.string(),
  currency: z.string(),
  category: z.string(),
  activity_scope: z.enum(["unreviewed", "business", "personal"]),
});

/** Every movement of one calendar year, for the Activity page. Read page by page: PostgREST returns at most 1000 rows. */
export async function readYearMovements(supabase: SupabaseClient, userId: string, year: number): Promise<ActivityRow[]> {
  const failure = "The transactions could not be read.";
  if (!Number.isSafeInteger(year) || year < 2000 || year > 2100) {
    throw new FinanceStoreError(failure);
  }
  const pageSize = 1000;
  const rows: ActivityRow[] = [];
  for (let from = 0; ; from += pageSize) {
    const page = await supabase
      .from("transactions")
      .select("booking_date, amount::text, currency, category, activity_scope")
      .eq("user_id", userId)
      .gte("booking_date", `${year}-01-01`)
      .lte("booking_date", `${year}-12-31`)
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    raise(page.error, failure);
    const parsed = z.array(yearMovementRowSchema).safeParse(page.data ?? []);
    if (!parsed.success) {
      throw new FinanceStoreError(failure);
    }
    for (const row of parsed.data) {
      const amountMinor = decimalToMinor(row.amount);
      if (amountMinor === null) {
        throw new FinanceStoreError(failure);
      }
      rows.push({
        bookingDate: row.booking_date,
        amountMinor,
        currency: row.currency,
        category: row.category,
        activityScope: row.activity_scope,
      });
    }
    if (parsed.data.length < pageSize) {
      break;
    }
  }
  return rows;
}

/** Business movements booked between two dates, with the VAT details the user stated. */
export async function readBusinessInvoiceRows(
  supabase: SupabaseClient,
  userId: string,
  period: { from: string; to: string },
  /** Movement ids an issued invoice already carries: counting them again would double the quarter. */
  paidInvoices: ReadonlySet<string> = new Set(),
): Promise<(BusinessInvoiceRow & { category: string })[]> {
  const failure = "The VAT totals could not be read.";
  const rows: (BusinessInvoiceRow & { category: string })[] = [];
  // PostgREST returns at most 1000 rows per request, so the rows are read page by page.
  for (let from = 0; ; from += businessInvoicePageSize) {
    const page = await supabase
      .from("transactions")
      .select("id, amount::text, currency, category, vat_treatment, withholding_percent")
      .eq("user_id", userId)
      .eq("activity_scope", "business")
      .gte("booking_date", period.from)
      .lte("booking_date", period.to)
      .order("id", { ascending: true })
      .range(from, from + businessInvoicePageSize - 1);
    raise(page.error, failure);
    const parsed = z.array(businessInvoiceRowSchema).safeParse(page.data ?? []);
    if (!parsed.success) {
      throw new FinanceStoreError(failure);
    }
    for (const row of parsed.data) {
      if (paidInvoices.has(row.id)) {
        continue;
      }
      const amountMinor = decimalToMinor(row.amount);
      if (amountMinor === null) {
        throw new FinanceStoreError(failure);
      }
      rows.push({
        amountMinor,
        currency: row.currency,
        category: row.category,
        vatTreatment: row.vat_treatment,
        withholdingPercent: row.withholding_percent,
      });
    }
    if (parsed.data.length < businessInvoicePageSize) {
      break;
    }
  }
  return rows;
}

/** Base, VAT and withholding of the 2026 business movements, and the figures proposed for Modelo 130. */
export async function readBusinessInvoiceSummary(
  supabase: SupabaseClient,
  userId: string,
  /** Movements already carried by an issued invoice, and what those invoices bring to the Modelo 130. */
  issued: { paid?: ReadonlySet<string>; totals?: { baseMinor: number; withholdingMinor: number; invoices: number } } = {},
): Promise<{ summary: BusinessInvoiceSummary; suggestion: Modelo130Suggestion }> {
  const rows = await readBusinessInvoiceRows(supabase, userId, { from: "2026-01-01", to: "2026-12-31" }, issued.paid ?? new Set());
  const summary = summarizeBusinessInvoices(rows);
  const suggestion = suggestModelo130(rows, issued.totals);
  if (!summary || !suggestion) {
    throw new FinanceStoreError("The VAT totals could not be read.");
  }
  return { summary, suggestion };
}

/** The name of the account that holds what the user types by hand, in each language. */
export const manualAccountName = "NEVIO";

/** The import batch that holds the hand-typed movements of that account. */
const manualFileName = "manual";

/**
 * Saves one business expense the user typed, with no bank file involved. It lands in a
 * dedicated account and import batch so it is told apart from an imported movement, and
 * it is marked as activity with its VAT, which is what the quarterly models read.
 */
export async function addManualExpense(
  supabase: SupabaseClient,
  userId: string,
  expense: ManualExpense,
): Promise<void> {
  const failure = "The expense could not be saved.";
  const accountRow = await supabase
    .from("bank_accounts")
    .select("id")
    .eq("user_id", userId)
    .eq("name", manualAccountName)
    .maybeSingle();
  raise(accountRow.error, failure);
  let accountId = z.object({ id: z.string().uuid() }).safeParse(accountRow.data).data?.id ?? null;
  if (!accountId) {
    const created = await supabase
      .from("bank_accounts")
      .insert({ user_id: userId, name: manualAccountName, currency: "EUR" })
      .select("id")
      .single();
    raise(created.error, failure);
    accountId = z.object({ id: z.string().uuid() }).parse(created.data).id;
  }

  const batchRow = await supabase
    .from("import_batches")
    .select("id, imported_count, row_count")
    .eq("user_id", userId)
    .eq("account_id", accountId)
    .eq("file_name", manualFileName)
    .maybeSingle();
  raise(batchRow.error, failure);
  const batch = z.object({ id: z.string().uuid(), imported_count: z.number().int(), row_count: z.number().int() }).safeParse(batchRow.data);
  let batchId: string;
  if (batch.success) {
    batchId = batch.data.id;
    const bumped = await supabase
      .from("import_batches")
      .update({ row_count: batch.data.row_count + 1, imported_count: batch.data.imported_count + 1 })
      .eq("id", batchId)
      .eq("user_id", userId);
    raise(bumped.error, failure);
  } else {
    const created = await supabase
      .from("import_batches")
      .insert({ user_id: userId, account_id: accountId, file_name: manualFileName, row_count: 1, imported_count: 1, duplicate_count: 0, rejected_count: 0 })
      .select("id")
      .single();
    raise(created.error, failure);
    batchId = z.object({ id: z.string().uuid() }).parse(created.data).id;
  }

  const normalized = normalizeDescription(expense.description);
  // The occurrence keeps two identical expenses of the same day apart.
  const sameDay = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("account_id", accountId)
    .eq("booking_date", expense.bookingDate);
  raise(sameDay.error, failure);
  const inserted = await supabase.from("transactions").insert({
    user_id: userId,
    account_id: accountId,
    import_batch_id: batchId,
    booking_date: expense.bookingDate,
    value_date: null,
    amount: minorToDecimal(-expense.paidMinor),
    currency: "EUR",
    original_description: expense.description,
    normalized_description: normalized === "" ? expense.description.toLowerCase() : normalized,
    balance_after: null,
    original_row: { source: "manual" },
    fingerprint: transactionFingerprint({
      accountId,
      bookingDate: expense.bookingDate,
      amountMinor: -expense.paidMinor,
      normalizedDescription: normalized,
      occurrence: (sameDay.count ?? 0) + 1,
    }),
    category: expense.category,
    category_status: "confirmed",
    activity_scope: "business",
    vat_treatment: expense.vatTreatment,
    withholding_percent: null,
  });
  raise(inserted.error, failure);
}

export async function markUnreviewedAccountScope(
  supabase: SupabaseClient,
  userId: string,
  input: { accountId: string; activityScope: "business" | "personal" },
): Promise<number> {
  const account = await supabase
    .from("bank_accounts")
    .select("id")
    .eq("id", input.accountId)
    .eq("user_id", userId)
    .maybeSingle();
  raise(account.error, "The activity could not be saved.");
  const accountRow = z.object({ id: z.string().uuid() }).safeParse(account.data);
  if (!accountRow.success) {
    throw new FinanceStoreError("The activity could not be saved.");
  }
  const updated = await supabase
    .from("transactions")
    .update({ activity_scope: input.activityScope })
    .eq("user_id", userId)
    .eq("account_id", accountRow.data.id)
    .eq("activity_scope", "unreviewed")
    .select("id");
  raise(updated.error, "The activity could not be saved.");
  const rows = z.array(z.object({ id: z.string().uuid() })).safeParse(updated.data ?? []);
  if (!rows.success) {
    throw new FinanceStoreError("The activity could not be saved.");
  }
  return rows.data.length;
}

export async function deleteTransaction(supabase: SupabaseClient, userId: string, transactionId: string) {
  const removed = await supabase.from("transactions").delete().eq("id", transactionId).eq("user_id", userId).select("id");
  raise(removed.error, "The transaction could not be deleted.");
  const rows = z.array(z.object({ id: z.string().uuid() })).safeParse(removed.data ?? []);
  if (!rows.success || rows.data.length === 0) {
    throw new FinanceStoreError("The transaction could not be deleted.");
  }
}

export async function deleteImportBatch(supabase: SupabaseClient, userId: string, importId: string) {
  const removed = await supabase.from("import_batches").delete().eq("id", importId).eq("user_id", userId).select("id");
  raise(removed.error, "The import could not be deleted.");
  const rows = z.array(z.object({ id: z.string().uuid() })).safeParse(removed.data ?? []);
  if (!rows.success || rows.data.length === 0) {
    throw new FinanceStoreError("The import could not be deleted.");
  }
}
