"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid } from "@/features/documents/files";
import { isVatTreatment } from "@/features/finance/invoice-amounts";
import { computeInvoice, invoiceDateAllowed, type InvoiceProblem } from "@/features/invoices/amounts";
import { readClientForm, readIssuerForm, type PartyField } from "@/features/invoices/schema";
import {
  createClient,
  deleteClient,
  deleteLastInvoice,
  InvoiceStoreError,
  issueInvoice,
  listClients,
  readIssuer,
  saveIssuer,
} from "@/features/invoices/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

export type PartyState = { status: "idle" | "saved" } | { status: "error"; code: PartyField | "duplicate" | "save" };

export type InvoiceFormState =
  | { status: "idle" }
  | { status: "error"; code: InvoiceProblem | "client" | "issuer" | "note" | "order" | "save"; line?: number };

export type InvoiceDeleteState = { status: "idle" } | { status: "error"; code: "not-last" | "save" };

async function requireAccount() {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/invoices"));
  }
  const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  return context;
}

function known(error: unknown): error is InvoiceStoreError | ProfileStoreError {
  return error instanceof InvoiceStoreError || error instanceof ProfileStoreError;
}

export async function saveIssuerAction(_previous: PartyState, form: FormData): Promise<PartyState> {
  const read = readIssuerForm(form);
  if (!read.ok) {
    return { status: "error", code: read.field };
  }
  try {
    const context = await requireAccount();
    await saveIssuer(context.supabase, context.user.id, read.value);
  } catch (error) {
    if (known(error)) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  return { status: "saved" };
}

export async function createClientAction(_previous: PartyState, form: FormData): Promise<PartyState> {
  const read = readClientForm(form);
  if (!read.ok) {
    return { status: "error", code: read.field };
  }
  try {
    const context = await requireAccount();
    await createClient(context.supabase, context.user.id, read.value);
  } catch (error) {
    if (known(error)) {
      return { status: "error", code: error instanceof InvoiceStoreError && error.reason === "duplicate" ? "duplicate" : "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  return { status: "saved" };
}

export async function deleteClientAction(_previous: PartyState, form: FormData): Promise<PartyState> {
  const clientId = form.get("clientId");
  if (typeof clientId !== "string" || !isUuid(clientId)) {
    return { status: "error", code: "save" };
  }
  try {
    const context = await requireAccount();
    await deleteClient(context.supabase, context.user.id, clientId);
  } catch (error) {
    if (known(error)) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  return { status: "saved" };
}

function texts(form: FormData, name: string): string[] {
  return form.getAll(name).map((value) => (typeof value === "string" ? value : ""));
}

/** Calculates the invoice again on the server, issues it, and opens it. Nothing comes from the browser's totals. */
export async function issueInvoiceAction(_previous: InvoiceFormState, form: FormData): Promise<InvoiceFormState> {
  const clientId = form.get("clientId");
  const issueDate = form.get("issueDate");
  const vatTreatment = form.get("vatTreatment");
  const withholding = Number(form.get("withholdingPercent"));
  const legalNote = (typeof form.get("legalNote") === "string" ? String(form.get("legalNote")) : "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (typeof clientId !== "string" || !isUuid(clientId)) {
    return { status: "error", code: "client" };
  }
  if (typeof issueDate !== "string" || !invoiceDateAllowed(issueDate)) {
    return { status: "error", code: "date" };
  }
  const descriptions = texts(form, "description");
  const quantities = texts(form, "quantity");
  const prices = texts(form, "unitPrice");
  // A row left completely empty is ignored. A row filled in part is checked and refused.
  const lines = descriptions
    .map((description, index) => ({ description, quantity: quantities[index] ?? "", unitPrice: prices[index] ?? "" }))
    .filter((line) => line.description.trim() !== "" || line.quantity.trim() !== "" || line.unitPrice.trim() !== "");
  const computed = computeInvoice({ lines, vatTreatment: typeof vatTreatment === "string" ? vatTreatment : "", withholdingPercent: withholding });
  if (!computed.ok) {
    return { status: "error", code: computed.problem, line: computed.line };
  }
  if (typeof vatTreatment !== "string" || !isVatTreatment(vatTreatment)) {
    return { status: "error", code: "vat" };
  }
  // An invoice without VAT has to say why: the user writes the legal mention.
  if (vatTreatment === "no_vat" && legalNote.length < 5) {
    return { status: "error", code: "note" };
  }

  let invoiceId: string;
  try {
    const context = await requireAccount();
    const [issuer, clients] = await Promise.all([readIssuer(context.supabase, context.user.id), listClients(context.supabase, context.user.id)]);
    if (!issuer) {
      return { status: "error", code: "issuer" };
    }
    const client = clients.find((item) => item.id === clientId);
    if (!client) {
      return { status: "error", code: "client" };
    }
    invoiceId = await issueInvoice(context.supabase, { client, issuer, issueDate, vatTreatment, totals: computed.totals, legalNote });
  } catch (error) {
    if (error instanceof InvoiceStoreError) {
      return { status: "error", code: error.reason === "date" ? "order" : error.reason === "client" ? "client" : "save" };
    }
    if (error instanceof ProfileStoreError) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  redirect(`/invoices/${invoiceId}`);
}

export async function deleteInvoiceAction(_previous: InvoiceDeleteState, form: FormData): Promise<InvoiceDeleteState> {
  const invoiceId = form.get("invoiceId");
  if (typeof invoiceId !== "string" || !isUuid(invoiceId)) {
    return { status: "error", code: "save" };
  }
  try {
    const context = await requireAccount();
    if (!(await deleteLastInvoice(context.supabase, invoiceId))) {
      return { status: "error", code: "not-last" };
    }
  } catch (error) {
    if (known(error)) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  redirect("/invoices");
}
