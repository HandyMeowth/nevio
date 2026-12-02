"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkUpload, isUuid, maxDocumentBytes } from "@/features/documents/files";
import { createDocument, deleteDocument, DocumentStoreError, setDocumentTransaction } from "@/features/documents/services/store";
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
