"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasPlanAccess } from "@/features/billing/services/access";
import { checkUpload, isUuid, maxDocumentBytes } from "@/features/documents/files";
import { supplierName } from "@/features/documents/missing-invoices";
import { createDocument, DocumentStoreError, listUndocumentedExpenses, readTransactionLabel } from "@/features/documents/services/store";
import { gmailQuery, proposeInvoices, type HuntExpense, type InvoiceProposal } from "@/features/mail/match";
import { downloadAttachment, openMailSession, readMailConfig, searchPdfs } from "@/features/mail/services/google";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

export type HuntState =
  | { status: "idle" }
  | { status: "found"; proposals: InvoiceProposal[]; searched: number }
  | { status: "error"; code: "off" | "not-connected" | "read" };

/** Suppliers searched in one go: each one is a few calls to Gmail, and the page has to answer in time. */
const maxSuppliers = 8;

async function session() {
  const context = await getSessionContext();
  if (!context) redirect(signInPath("/documents"));
  return context;
}

/** Looks in the connected mailbox for the PDFs of the payments with no invoice. It proposes; nothing is saved. */
export async function huntInvoicesAction(): Promise<HuntState> {
  const context = await session();
  const config = readMailConfig();
  if (!config) return { status: "error", code: "off" };
  const mail = await openMailSession(context.supabase, context.user.id, config);
  if (!mail) return { status: "error", code: "not-connected" };
  const year = Number(new Date().toISOString().slice(0, 4));
  let expenses: HuntExpense[];
  try {
    const rows = await listUndocumentedExpenses(context.supabase, context.user.id, year);
    expenses = rows.flatMap((row) => (row.id ? [{ id: row.id, supplier: supplierName(row.description), bookingDate: row.bookingDate, amountMinor: row.amountMinor }] : []));
  } catch (error) {
    if (error instanceof DocumentStoreError) return { status: "error", code: "read" };
    throw error;
  }
  const bySupplier = new Map<string, HuntExpense[]>();
  for (const expense of expenses) bySupplier.set(expense.supplier, [...(bySupplier.get(expense.supplier) ?? []), expense]);
  const suppliers = [...bySupplier.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, maxSuppliers);
  const found = await Promise.all(
    suppliers.map(async ([supplier, list]) => {
      const query = gmailQuery(supplier, year);
      return query ? proposeInvoices(list, await searchPdfs(mail, query)) : [];
    }),
  );
  return { status: "found", proposals: found.flat().sort((a, b) => b.expense.bookingDate.localeCompare(a.expense.bookingDate)), searched: suppliers.length };
}

export type AttachFoundState = { status: "attached" } | { status: "error"; code: "off" | "not-connected" | "input" | "download" | "too-large" | "type" | "save" | "plan" };

/** Saves one proposed PDF in Documents, attached to its payment. Called once per confirmation. Searching is free; attaching is part of the NEVIO plan (D23). */
export async function attachFoundInvoiceAction(input: { transactionId: string; messageId: string; attachmentId: string; fileName: string }): Promise<AttachFoundState> {
  const context = await session();
  const config = readMailConfig();
  if (!config) return { status: "error", code: "off" };
  if (!isUuid(input.transactionId)) return { status: "error", code: "input" };
  if (!(await hasPlanAccess(context.supabase, context.user))) return { status: "error", code: "plan" };
  const mail = await openMailSession(context.supabase, context.user.id, config);
  if (!mail) return { status: "error", code: "not-connected" };
  try {
    if (!(await readTransactionLabel(context.supabase, context.user.id, input.transactionId))) return { status: "error", code: "input" };
    const bytes = await downloadAttachment(mail, input.messageId, input.attachmentId);
    if (!bytes) return { status: "error", code: "download" };
    if (bytes.length > maxDocumentBytes) return { status: "error", code: "too-large" };
    const checked = checkUpload({ name: String(input.fileName).slice(0, 200), bytes });
    if (!checked.ok || checked.mimeType !== "application/pdf") return { status: "error", code: "type" };
    await createDocument(context.supabase, context.user.id, { fileName: checked.fileName, mimeType: checked.mimeType, bytes, transactionId: input.transactionId });
  } catch (error) {
    if (error instanceof DocumentStoreError) return { status: "error", code: "save" };
    throw error;
  }
  revalidatePath("/documents");
  revalidatePath("/transactions");
  return { status: "attached" };
}
