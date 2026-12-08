"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { isAssignableCategory } from "@/features/finance/categories";
import { isFileLevelCsvFailure, maxCsvBytes, readCsvRows } from "@/features/finance/csv/rows";
import { previewCsv } from "@/features/finance/csv/preview";
import { columnMappingSchema } from "@/features/finance/csv/mapping";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { readManualExpense, type ManualExpenseField } from "@/features/finance/manual-expense";
import {
  addManualExpense,
  createBankAccount,
  deleteCategorizationRule,
  deleteImportBatch,
  deleteTransaction,
  FinanceStoreError,
  importAccountCsv,
  markUnreviewedAccountScope,
  updateTransactionActivityScope,
  updateTransactionTaxDetails,
  updateTransactionCategory,
} from "@/features/finance/services/store";
import { createAccountSchema, importFileName, isActivityScope, issueMap } from "@/features/finance/schema";
import { isMovementVatTreatment, isReverseCharge, isWithholdingPercent } from "@/features/finance/invoice-amounts";
import { isSupplierInvoiceNumber, isSupplierTaxId, normalizeSupplierTaxId, updateSupplierDetails } from "@/features/finance/services/supplier-details";
import { acceptSuggestions, pendingLimit } from "@/features/finance/services/suggestions";
import { getSessionContext } from "@/lib/auth/session";
import { signInPath } from "@/lib/auth/paths";

export type CreateAccountState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Record<string, string>;
  account: { id: string; name: string; currency: string; ibanLast4: string | null } | null;
};

export type PreviewState = {
  status: "idle" | "error" | "ready";
  message: string;
  headerLine: number;
  columns: string[];
  samples: string[][];
};

export type ImportState = {
  status: "idle" | "error" | "success";
  message: string;
  importedCount: number;
  duplicateCount: number;
  rejectedCount: number;
  rejected: { line: number; reason: string }[];
};

export type DeleteState = {
  status: "idle" | "error" | "success";
  message: string;
};

export type CategoryState = {
  status: "idle" | "error" | "success";
  message: string;
};

type FinanceAccess =
  | { ok: true; supabase: SupabaseClient; userId: string }
  | { ok: false; message: string };

async function requireFinance(nextPath: string): Promise<FinanceAccess> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath(nextPath));
  }
  try {
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt) {
      redirect("/onboarding");
    }
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return { ok: false, message: error.message };
    }
    throw error;
  }
  return { ok: true, supabase: context.supabase, userId: context.user.id };
}

function storeFailure(error: unknown, fallback: string): string {
  if (error instanceof FinanceStoreError) {
    return error.message;
  }
  throw error instanceof Error ? error : new Error(fallback);
}

function fieldText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function optionalColumn(formData: FormData, name: string): string | undefined {
  const value = fieldText(formData, name).trim();
  return value === "" ? undefined : value;
}

function mappingFromForm(formData: FormData): unknown {
  const valueDate = optionalColumn(formData, "valueDate");
  const balance = optionalColumn(formData, "balance");
  const shared = {
    date: fieldText(formData, "date"),
    description: fieldText(formData, "description"),
    ...(valueDate ? { valueDate } : {}),
    ...(balance ? { balance } : {}),
  };
  if (fieldText(formData, "amountMode") === "split") {
    return {
      ...shared,
      debit: fieldText(formData, "debit"),
      credit: fieldText(formData, "credit"),
    };
  }
  return { ...shared, amount: fieldText(formData, "amount") };
}

async function readUpload(formData: FormData): Promise<ArrayBuffer | { message: string }> {
  const value = formData.get("file");
  if (!(value instanceof File) || value.size === 0) {
    return { message: "Choose a CSV file." };
  }
  if (value.size > maxCsvBytes) {
    return { message: "The file is larger than 5 MB." };
  }
  return value.arrayBuffer();
}

function refreshFinance() {
  revalidatePath("/transactions");
  revalidatePath("/transactions/import");
  revalidatePath("/taxes");
}

export async function createAccountAction(_state: CreateAccountState, formData: FormData): Promise<CreateAccountState> {
  const session = await requireFinance("/transactions/import");
  if (!session.ok) {
    return { status: "error", message: session.message, fieldErrors: {}, account: null };
  }
  const parsed = createAccountSchema.safeParse({
    name: fieldText(formData, "name"),
    currency: fieldText(formData, "currency"),
    ibanLast4: fieldText(formData, "ibanLast4"),
  });
  if (!parsed.success) {
    return { status: "error", message: "The account could not be saved.", fieldErrors: issueMap(parsed.error), account: null };
  }
  try {
    const account = await createBankAccount(session.supabase, session.userId, parsed.data);
    refreshFinance();
    return {
      status: "success",
      message: "Account saved.",
      fieldErrors: {},
      account: { id: account.id, name: account.name, currency: account.currency, ibanLast4: account.ibanLast4 },
    };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The account could not be saved."), fieldErrors: {}, account: null };
  }
}

export async function previewCsvAction(_state: PreviewState, formData: FormData): Promise<PreviewState> {
  const session = await requireFinance("/transactions/import");
  if (!session.ok) {
    return { status: "error", message: session.message, headerLine: 0, columns: [], samples: [] };
  }
  const upload = await readUpload(formData);
  if (!(upload instanceof ArrayBuffer)) {
    return { status: "error", message: upload.message, headerLine: 0, columns: [], samples: [] };
  }
  // Parsed for the mapping screen, then dropped with this request.
  const preview = previewCsv(upload);
  if (!preview.ok) {
    return { status: "error", message: preview.reason, headerLine: 0, columns: [], samples: [] };
  }
  return {
    status: "ready",
    message: "",
    headerLine: preview.preview.headerLine,
    columns: preview.preview.columns,
    samples: preview.preview.samples,
  };
}

export async function importCsvAction(_state: ImportState, formData: FormData): Promise<ImportState> {
  const empty = { importedCount: 0, duplicateCount: 0, rejectedCount: 0, rejected: [] as { line: number; reason: string }[] };
  const session = await requireFinance("/transactions/import");
  if (!session.ok) {
    return { status: "error", message: session.message, ...empty };
  }
  const accountId = String(formData.get("accountId") ?? "");
  if (!z.string().uuid().safeParse(accountId).success) {
    return { status: "error", message: "Choose an account.", ...empty };
  }
  const mapping = columnMappingSchema.safeParse(mappingFromForm(formData));
  if (!mapping.success) {
    return { status: "error", message: "The column mapping is invalid.", ...empty };
  }
  const upload = await readUpload(formData);
  if (!(upload instanceof ArrayBuffer)) {
    return { status: "error", message: upload.message, ...empty };
  }
  const file = formData.get("file");
  const fileName = importFileName(file instanceof File ? file.name : "");
  // The file is parsed here and is not written to storage.
  const read = readCsvRows(upload, { accountId, mapping: mapping.data });
  if (isFileLevelCsvFailure(read)) {
    return { status: "error", message: read.rejected[0]?.reason ?? "The file could not be read.", ...empty };
  }
  try {
    const summary = await importAccountCsv(session.supabase, {
      userId: session.userId,
      accountId,
      fileName,
      mapping: mapping.data,
      accepted: read.accepted,
      rejected: read.rejected,
    });
    refreshFinance();
    const rejected = read.rejected.map((row) => ({ line: row.line, reason: row.reason }));
    const message =
      summary.importedCount === 0 && summary.duplicateCount > 0
        ? "Nothing new was imported. Those rows are already on this account."
        : "Import finished.";
    return {
      status: "success",
      message,
      importedCount: summary.importedCount,
      duplicateCount: summary.duplicateCount,
      rejectedCount: summary.rejectedCount,
      rejected,
    };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The import could not be saved."), ...empty };
  }
}

export type ManualExpenseState = {
  status: "idle" | "error" | "success";
  message: string;
  /** The field to fix, so the form can point at it. */
  field?: ManualExpenseField;
};

/** Saves an expense the user typed. The quarterly models read it like any other business movement. */
export async function addManualExpenseAction(_state: ManualExpenseState, formData: FormData): Promise<ManualExpenseState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const read = readManualExpense({
    bookingDate: fieldText(formData, "bookingDate"),
    description: fieldText(formData, "description"),
    amount: fieldText(formData, "amount"),
    category: fieldText(formData, "category"),
    vatTreatment: fieldText(formData, "vatTreatment"),
  });
  if (!read.ok) {
    return { status: "error", message: "Check this field.", field: read.field };
  }
  try {
    await addManualExpense(session.supabase, session.userId, read.expense);
    refreshFinance();
    return { status: "success", message: "Expense saved." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The expense could not be saved.") };
  }
}

export async function updateCategoryAction(_state: CategoryState, formData: FormData): Promise<CategoryState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const transactionId = fieldText(formData, "transactionId");
  const category = fieldText(formData, "category");
  if (!z.string().uuid().safeParse(transactionId).success) {
    return { status: "error", message: "The category could not be saved." };
  }
  if (!isAssignableCategory(category)) {
    return { status: "error", message: "Choose a category." };
  }
  try {
    await updateTransactionCategory(session.supabase, session.userId, {
      transactionId,
      category,
      applySimilar: fieldText(formData, "applySimilar") === "yes",
    });
    refreshFinance();
    return { status: "success", message: "Category saved." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The category could not be saved.") };
  }
}

export async function updateActivityScopeAction(_state: CategoryState, formData: FormData): Promise<CategoryState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const transactionId = fieldText(formData, "transactionId");
  const activityScope = fieldText(formData, "activityScope");
  if (!z.string().uuid().safeParse(transactionId).success || !isActivityScope(activityScope)) {
    return { status: "error", message: "The activity could not be saved." };
  }
  try {
    await updateTransactionActivityScope(session.supabase, session.userId, { transactionId, activityScope });
    refreshFinance();
    return { status: "success", message: "Activity saved." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The activity could not be saved.") };
  }
}

export async function updateTaxDetailsAction(_state: CategoryState, formData: FormData): Promise<CategoryState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const failure = "The VAT details could not be saved.";
  const transactionId = fieldText(formData, "transactionId");
  const vatTreatment = fieldText(formData, "vatTreatment");
  // The withholding field exists only on a payment received.
  const withholdingField = formData.get("withholdingPercent");
  if (!z.string().uuid().safeParse(transactionId).success) {
    return { status: "error", message: failure };
  }
  if (!isMovementVatTreatment(vatTreatment)) {
    return { status: "error", message: "Choose the VAT of this movement." };
  }
  // The reverse charge is for a payment only: a payment received never carries the withholding field's absence.
  if (isReverseCharge(vatTreatment) && withholdingField !== null) {
    return { status: "error", message: "The reverse charge applies to a payment, not to money received." };
  }
  let withholdingPercent: number | null = null;
  if (withholdingField !== null) {
    const text = typeof withholdingField === "string" ? withholdingField.trim() : "";
    if (!/^\d{1,2}$/.test(text) || !isWithholdingPercent(Number(text))) {
      return { status: "error", message: "Choose the withholding of this movement." };
    }
    withholdingPercent = Number(text);
  }
  try {
    await updateTransactionTaxDetails(session.supabase, session.userId, { transactionId, vatTreatment, withholdingPercent });
    refreshFinance();
    return { status: "success", message: "VAT details saved." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, failure) };
  }
}

/** The supplier of a business payment: its tax id and the number of its invoice, for the record books. */
export async function updateSupplierDetailsAction(_state: CategoryState, formData: FormData): Promise<CategoryState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const failure = "The supplier details could not be saved.";
  const transactionId = fieldText(formData, "transactionId");
  if (!z.string().uuid().safeParse(transactionId).success) {
    return { status: "error", message: failure };
  }
  const taxId = normalizeSupplierTaxId(fieldText(formData, "supplierTaxId"));
  const number = fieldText(formData, "supplierInvoiceNumber").trim();
  if (taxId !== "" && !isSupplierTaxId(taxId)) {
    return { status: "error", message: "Enter the supplier tax id with letters and digits only, such as B12345678." };
  }
  if (number !== "" && !isSupplierInvoiceNumber(number)) {
    return { status: "error", message: "Enter the invoice number in 40 characters at most." };
  }
  try {
    await updateSupplierDetails(session.supabase, session.userId, {
      transactionId,
      supplierTaxId: taxId === "" ? null : taxId,
      supplierInvoiceNumber: number === "" ? null : number,
    });
    refreshFinance();
    return { status: "success", message: "Supplier saved." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, failure) };
  }
}

export async function markAccountScopeAction(_state: CategoryState, formData: FormData): Promise<CategoryState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const accountId = fieldText(formData, "accountId");
  const activityScope = fieldText(formData, "activityScope");
  if (!z.string().uuid().safeParse(accountId).success || (activityScope !== "business" && activityScope !== "personal")) {
    return { status: "error", message: "The activity could not be saved." };
  }
  try {
    const updated = await markUnreviewedAccountScope(session.supabase, session.userId, { accountId, activityScope });
    refreshFinance();
    const label = activityScope === "business" ? "business" : "personal";
    return {
      status: "success",
      message: updated === 0 ? "No unreviewed movements on this account." : `Marked ${updated} unreviewed movements as ${label}.`,
    };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The activity could not be saved.") };
  }
}

export async function deleteRuleAction(_state: DeleteState, formData: FormData): Promise<DeleteState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const ruleId = fieldText(formData, "ruleId");
  if (!z.string().uuid().safeParse(ruleId).success) {
    return { status: "error", message: "The rule could not be deleted." };
  }
  try {
    await deleteCategorizationRule(session.supabase, session.userId, ruleId);
    refreshFinance();
    return { status: "success", message: "Rule deleted." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The rule could not be deleted.") };
  }
}

export async function deleteTransactionAction(_state: DeleteState, formData: FormData): Promise<DeleteState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const transactionId = String(formData.get("transactionId") ?? "");
  if (!z.string().uuid().safeParse(transactionId).success) {
    return { status: "error", message: "The transaction could not be deleted." };
  }
  try {
    await deleteTransaction(session.supabase, session.userId, transactionId);
    refreshFinance();
    return { status: "success", message: "Transaction deleted." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The transaction could not be deleted.") };
  }
}

export async function deleteImportAction(_state: DeleteState, formData: FormData): Promise<DeleteState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const importId = String(formData.get("importId") ?? "");
  if (!z.string().uuid().safeParse(importId).success) {
    return { status: "error", message: "The import could not be deleted." };
  }
  try {
    await deleteImportBatch(session.supabase, session.userId, importId);
    refreshFinance();
    return { status: "success", message: "Import deleted." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, "The import could not be deleted.") };
  }
}

export async function acceptSuggestionsAction(_state: CategoryState, formData: FormData): Promise<CategoryState> {
  const session = await requireFinance("/transactions");
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const failure = "The suggestions could not be saved.";
  const scope = fieldText(formData, "scope");
  const ids = formData.getAll("transactionId").filter((value): value is string => typeof value === "string");
  if (scope !== "all" && (ids.length === 0 || ids.length > pendingLimit || !ids.every((id) => z.string().uuid().safeParse(id).success))) {
    return { status: "error", message: failure };
  }
  try {
    const saved = await acceptSuggestions(session.supabase, session.userId, scope === "all" ? "all" : ids);
    refreshFinance();
    return saved > 0 ? { status: "success", message: "Suggestions accepted." } : { status: "error", message: "Nothing left to accept." };
  } catch (error) {
    return { status: "error", message: storeFailure(error, failure) };
  }
}
