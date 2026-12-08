"use server";

import { hasPlanAccess } from "@/features/billing/services/access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkUpload, isUuid, maxDocumentBytes } from "@/features/documents/files";
import { documentReadingDailyLimit, proposeTaxDetails, type DocumentReading, type ReadingProposal } from "@/features/documents/reading";
import { readWithModel } from "@/features/documents/services/reader";
import {
  createDocument,
  deleteDocument,
  DocumentStoreError,
  downloadDocument,
  readDocumentTransaction,
  readReadingConsent,
  recordDocumentRead,
  saveReadingConsent,
  setDocumentTransaction,
} from "@/features/documents/services/store";
import { isVatTreatment } from "@/features/finance/invoice-amounts";
import { FinanceStoreError, updateTransactionActivityScope, updateTransactionTaxDetails } from "@/features/finance/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

export type DocumentErrorCode = "no-file" | "empty" | "too-large" | "type" | "transaction" | "save" | "delete" | "missing" | "read";

export type DocumentState = { status: "idle" | "success" } | { status: "error"; code: DocumentErrorCode };

async function requireAccount() {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/documents"));
  }
  const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  return context;
}

function failure(error: unknown): DocumentState {
  if (error instanceof DocumentStoreError) {
    return { status: "error", code: error.reason };
  }
  if (error instanceof ProfileStoreError) {
    return { status: "error", code: "read" };
  }
  throw error;
}

function refresh() {
  revalidatePath("/documents");
  revalidatePath("/transactions");
}

function optionalTransaction(value: FormDataEntryValue | null): string | null | undefined {
  if (typeof value !== "string" || value === "") {
    return null;
  }
  return isUuid(value) ? value : undefined;
}

export async function uploadDocumentAction(_previous: DocumentState, formData: FormData): Promise<DocumentState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", code: "no-file" };
  }
  if (file.size > maxDocumentBytes) {
    return { status: "error", code: "too-large" };
  }
  const transactionId = optionalTransaction(formData.get("transactionId"));
  if (transactionId === undefined) {
    return { status: "error", code: "transaction" };
  }
  try {
    const context = await requireAccount();
    const bytes = new Uint8Array(await file.arrayBuffer());
    const checked = checkUpload({ name: file.name, bytes });
    if (!checked.ok) {
      return { status: "error", code: checked.reason };
    }
    await createDocument(context.supabase, context.user.id, { fileName: checked.fileName, mimeType: checked.mimeType, bytes, transactionId });
  } catch (error) {
    return failure(error);
  }
  refresh();
  return { status: "success" };
}

export type CaptureState = { status: "success"; documentId: string } | { status: "error"; code: DocumentErrorCode };

/** A photo taken on the phone: saved like any upload, and its id returned so the page can open it. */
export async function captureDocumentAction(formData: FormData): Promise<CaptureState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", code: "no-file" };
  }
  if (file.size > maxDocumentBytes) {
    return { status: "error", code: "too-large" };
  }
  let documentId: string;
  try {
    const context = await requireAccount();
    const bytes = new Uint8Array(await file.arrayBuffer());
    const checked = checkUpload({ name: file.name, bytes });
    if (!checked.ok) {
      return { status: "error", code: checked.reason };
    }
    documentId = await createDocument(context.supabase, context.user.id, { fileName: checked.fileName, mimeType: checked.mimeType, bytes, transactionId: null });
  } catch (error) {
    const failed = failure(error);
    return failed.status === "error" ? failed : { status: "error", code: "save" };
  }
  refresh();
  return { status: "success", documentId };
}

export async function deleteDocumentAction(_previous: DocumentState, formData: FormData): Promise<DocumentState> {
  const documentId = formData.get("documentId");
  if (typeof documentId !== "string" || !isUuid(documentId)) {
    return { status: "error", code: "missing" };
  }
  try {
    const context = await requireAccount();
    await deleteDocument(context.supabase, context.user.id, documentId);
  } catch (error) {
    return failure(error);
  }
  refresh();
  return { status: "success" };
}

/** Attaches the document to a transaction, or detaches it when no transaction is given. */
export async function attachDocumentAction(_previous: DocumentState, formData: FormData): Promise<DocumentState> {
  const documentId = formData.get("documentId");
  const transactionId = optionalTransaction(formData.get("transactionId"));
  if (typeof documentId !== "string" || !isUuid(documentId)) {
    return { status: "error", code: "missing" };
  }
  if (transactionId === undefined) {
    return { status: "error", code: "transaction" };
  }
  try {
    const context = await requireAccount();
    await setDocumentTransaction(context.supabase, context.user.id, documentId, transactionId);
  } catch (error) {
    return failure(error);
  }
  refresh();
  return { status: "success" };
}

export type ReadingErrorCode = "missing" | "no-transaction" | "no-consent" | "limit" | "not-configured" | "failed" | "read" | "save" | "choice" | "plan";

export type ReadingState =
  | { status: "idle" }
  | { status: "error"; code: ReadingErrorCode }
  | { status: "read"; reading: DocumentReading; proposal: ReadingProposal; inflow: boolean; remaining: number }
  | { status: "applied" };

export type ReadingConsentState = { status: "idle" | "error" };

export async function setReadingConsentAction(_previous: ReadingConsentState, formData: FormData): Promise<ReadingConsentState> {
  try {
    const context = await requireAccount();
    await saveReadingConsent(context.supabase, context.user.id, formData.get("consent") === "yes");
  } catch (error) {
    if (error instanceof DocumentStoreError || error instanceof ProfileStoreError) {
      return { status: "error" };
    }
    throw error;
  }
  revalidatePath("/documents");
  return { status: "idle" };
}

function readingFailure(error: unknown): ReadingState {
  if (error instanceof DocumentStoreError) {
    return { status: "error", code: error.reason === "missing" ? "missing" : error.reason === "save" ? "save" : "read" };
  }
  if (error instanceof ProfileStoreError) {
    return { status: "error", code: "read" };
  }
  if (error instanceof FinanceStoreError) {
    return { status: "error", code: "save" };
  }
  throw error;
}

/** Sends one stored document to the model and returns what it read. Nothing is saved. */
export async function readDocumentAction(_previous: ReadingState, formData: FormData): Promise<ReadingState> {
  const documentId = formData.get("documentId");
  if (typeof documentId !== "string" || !isUuid(documentId)) {
    return { status: "error", code: "missing" };
  }
  try {
    const context = await requireAccount();
    if (!(await hasPlanAccess(context.supabase, context.user))) {
      return { status: "error", code: "plan" };
    }
    if (!(await readReadingConsent(context.supabase, context.user.id))) {
      return { status: "error", code: "no-consent" };
    }
    if ((process.env.OPENAI_API_KEY ?? "").trim() === "") {
      return { status: "error", code: "not-configured" };
    }
    const transaction = await readDocumentTransaction(context.supabase, context.user.id, documentId);
    if (!transaction) {
      return { status: "error", code: "no-transaction" };
    }
    const document = await downloadDocument(context.supabase, context.user.id, documentId);
    // Counted before the model is called, so a failed or slow call cannot be repeated for free.
    const count = await recordDocumentRead(context.supabase);
    if (count === null) {
      return { status: "error", code: "limit" };
    }
    const result = await readWithModel({
      bytes: new Uint8Array(await document.file.arrayBuffer()),
      mimeType: document.mimeType,
      fileName: document.fileName,
    });
    if (!result.ok) {
      return { status: "error", code: result.reason };
    }
    return {
      status: "read",
      reading: result.reading,
      proposal: proposeTaxDetails(result.reading, transaction.amountMinor),
      inflow: transaction.amountMinor > 0,
      remaining: Math.max(documentReadingDailyLimit - count, 0),
    };
  } catch (error) {
    return readingFailure(error);
  }
}

/** Saves the VAT choice the user confirmed on the movement the document is attached to. */
export async function applyReadingAction(_previous: ReadingState, formData: FormData): Promise<ReadingState> {
  const documentId = formData.get("documentId");
  const vatTreatment = formData.get("vatTreatment");
  const withholdingText = formData.get("withholdingPercent");
  if (typeof documentId !== "string" || !isUuid(documentId)) {
    return { status: "error", code: "missing" };
  }
  if (typeof vatTreatment !== "string" || !isVatTreatment(vatTreatment)) {
    return { status: "error", code: "choice" };
  }
  try {
    const context = await requireAccount();
    const transaction = await readDocumentTransaction(context.supabase, context.user.id, documentId);
    if (!transaction) {
      return { status: "error", code: "no-transaction" };
    }
    let withholdingPercent: number | null = null;
    if (transaction.amountMinor > 0) {
      const value = typeof withholdingText === "string" ? Number(withholdingText) : Number.NaN;
      if (value !== 0 && value !== 7 && value !== 15) {
        return { status: "error", code: "choice" };
      }
      withholdingPercent = value;
    }
    await updateTransactionActivityScope(context.supabase, context.user.id, { transactionId: transaction.id, activityScope: "business" });
    await updateTransactionTaxDetails(context.supabase, context.user.id, { transactionId: transaction.id, vatTreatment, withholdingPercent });
  } catch (error) {
    return readingFailure(error);
  }
  refresh();
  revalidatePath("/taxes");
  revalidatePath("/overview");
  return { status: "applied" };
}
