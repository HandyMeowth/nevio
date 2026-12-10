"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUuid } from "@/features/documents/files";
import { hasPlanAccess } from "@/features/billing/services/access";
import { computeInvoice, invoiceDateAllowed, invoiceNumberLabel, type InvoiceProblem } from "@/features/invoices/amounts";
import { invoiceFileName, invoicePdfInput } from "@/features/invoices/document";
import { checkVies, isIntraEuReverseCharge, isOtherEuCountry, withReverseChargeMention, type ViesResult } from "@/features/invoices/eu";
import { buildInvoicePdf } from "@/features/invoices/pdf";
import { readClientForm, readIssuerForm, type PartyField } from "@/features/invoices/schema";
import { invoiceEmailConfigured, sendInvoiceEmail } from "@/features/invoices/services/email";
import {
  createClient,
  deleteClient,
  deleteLastInvoice,
  InvoiceStoreError,
  issueInvoice,
  issueRectifyingInvoice,
  listClients,
  markInvoiceEmailSent,
  readInvoice,
  readIssuer,
  recordInvoiceEmail,
  saveIssuer,
  setInvoiceTransaction,
} from "@/features/invoices/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";
import { formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

export type PartyState =
  | { status: "idle" | "saved"; vies?: ViesResult }
  | { status: "error"; code: PartyField | "duplicate" | "save" };

export type InvoiceFormState =
  | { status: "idle" }
  | { status: "error"; code: InvoiceProblem | "client" | "issuer" | "note" | "order" | "reason" | "original" | "save"; line?: number };

export type PaymentState = { status: "idle" | "saved" } | { status: "error"; code: "mismatch" | "taken" | "save" };

export type InvoiceEmailState = { status: "idle" | "sent" } | { status: "error"; code: "recipient" | "unavailable" | "limit" | "send" | "save" | "plan" };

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
  // A business in another EU country: its VAT number is checked in VIES. The client is saved either way.
  if (isOtherEuCountry(read.value.country)) {
    return { status: "saved", vies: await checkVies(read.value.country, read.value.taxId) };
  }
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
  const treatments = texts(form, "vatTreatment");
  // A row left completely empty is ignored. A row filled in part is checked and refused.
  const lines = descriptions
    .map((description, index) => ({ description, quantity: quantities[index] ?? "", unitPrice: prices[index] ?? "", vatTreatment: treatments[index] ?? "" }))
    .filter((line) => line.description.trim() !== "" || line.quantity.trim() !== "" || line.unitPrice.trim() !== "");
  const computed = computeInvoice({ lines, withholdingPercent: withholding });
  if (!computed.ok) {
    return { status: "error", code: computed.problem, line: computed.line };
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
    // A line without VAT has to say why. For a business in another EU country, NEVIO writes the reverse charge mention;
    // otherwise the user writes the legal mention.
    const treatments = computed.totals.vat.map((group) => group.treatment);
    const note = isIntraEuReverseCharge(client.country, treatments) ? withReverseChargeMention(legalNote) : legalNote;
    if (treatments.includes("no_vat") && note.length < 5) {
      return { status: "error", code: "note" };
    }
    invoiceId = await issueInvoice(context.supabase, { client, issuer, issueDate, totals: computed.totals, legalNote: note });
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

/**
 * Issues a rectifying invoice against one of the user's invoices. The lines are the differences:
 * the form starts from the original lines reversed, and the user keeps or changes them.
 */
export async function issueRectifyingAction(_previous: InvoiceFormState, form: FormData): Promise<InvoiceFormState> {
  const originalId = form.get("originalId");
  const issueDate = form.get("issueDate");
  const clean = (name: string) => (typeof form.get(name) === "string" ? String(form.get(name)) : "").replace(/\s+/g, " ").trim().slice(0, 300);
  const reason = clean("reason");
  const legalNote = clean("legalNote");
  if (typeof originalId !== "string" || !isUuid(originalId)) {
    return { status: "error", code: "original" };
  }
  if (typeof issueDate !== "string" || !invoiceDateAllowed(issueDate)) {
    return { status: "error", code: "date" };
  }
  if (reason.length < 5) {
    return { status: "error", code: "reason" };
  }
  const descriptions = texts(form, "description");
  const quantities = texts(form, "quantity");
  const prices = texts(form, "unitPrice");
  const treatments = texts(form, "vatTreatment");
  const lines = descriptions
    .map((description, index) => ({ description, quantity: quantities[index] ?? "", unitPrice: prices[index] ?? "", vatTreatment: treatments[index] ?? "" }))
    .filter((line) => line.description.trim() !== "" || line.quantity.trim() !== "" || line.unitPrice.trim() !== "");

  let invoiceId: string;
  try {
    const context = await requireAccount();
    const [issuer, original] = await Promise.all([readIssuer(context.supabase, context.user.id), readInvoice(context.supabase, context.user.id, originalId)]);
    if (!issuer) {
      return { status: "error", code: "issuer" };
    }
    if (!original || original.rectifiesInvoiceId !== null) {
      return { status: "error", code: "original" };
    }
    if (issueDate < original.issueDate) {
      return { status: "error", code: "order" };
    }
    // The withholding percentage is the one of the invoice being corrected, never the browser's.
    const computed = computeInvoice({ lines, withholdingPercent: original.withholdingPercent, mode: "rectifying" });
    if (!computed.ok) {
      return { status: "error", code: computed.problem, line: computed.line };
    }
    const treatments = computed.totals.vat.map((group) => group.treatment);
    const note = isIntraEuReverseCharge(original.client.country, treatments) ? withReverseChargeMention(legalNote) : legalNote;
    if (treatments.includes("no_vat") && note.length < 5) {
      return { status: "error", code: "note" };
    }
    invoiceId = await issueRectifyingInvoice(context.supabase, { originalId, issuer, issueDate, reason, totals: computed.totals, legalNote: note });
  } catch (error) {
    if (error instanceof InvoiceStoreError) {
      return { status: "error", code: error.reason === "date" ? "order" : error.reason === "client" ? "original" : "save" };
    }
    if (error instanceof ProfileStoreError) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  redirect(`/invoices/${invoiceId}`);
}

/**
 * Links invoices to the movements that paid them. The form sends pairs "invoice:movement";
 * a pair with nothing after the colon removes the link. The database checks each pair again.
 */
export async function linkPaymentsAction(_previous: PaymentState, form: FormData): Promise<PaymentState> {
  const pairs = texts(form, "pair")
    .map((value) => value.split(":"))
    .filter((parts): parts is [string, string] => parts.length === 2)
    .slice(0, 100);
  if (pairs.length === 0 || pairs.some(([invoiceId, transactionId]) => !isUuid(invoiceId) || (transactionId !== "" && !isUuid(transactionId)))) {
    return { status: "error", code: "save" };
  }
  let refused = false;
  try {
    const context = await requireAccount();
    for (const [invoiceId, transactionId] of pairs) {
      if (!(await setInvoiceTransaction(context.supabase, invoiceId, transactionId === "" ? null : transactionId))) {
        refused = true;
      }
    }
  } catch (error) {
    revalidatePath("/invoices");
    if (error instanceof InvoiceStoreError) {
      return { status: "error", code: error.reason === "taken" ? "taken" : "save" };
    }
    if (error instanceof ProfileStoreError) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath("/invoices");
  for (const [invoiceId] of pairs) {
    revalidatePath(`/invoices/${invoiceId}`);
  }
  return refused ? { status: "error", code: "mismatch" } : { status: "saved" };
}

/**
 * Sends an invoice as a PDF to the address the user typed. The PDF is built here from the
 * stored invoice. The sending is booked first, so the daily limit holds even if the mail fails.
 */
export async function sendInvoiceEmailAction(_previous: InvoiceEmailState, form: FormData): Promise<InvoiceEmailState> {
  const invoiceId = form.get("invoiceId");
  const recipient = (typeof form.get("recipient") === "string" ? String(form.get("recipient")) : "").trim().toLowerCase();
  const message = (typeof form.get("message") === "string" ? String(form.get("message")) : "").replace(/\r\n?/g, "\n").trim().slice(0, 500);
  if (typeof invoiceId !== "string" || !isUuid(invoiceId)) {
    return { status: "error", code: "save" };
  }
  if (recipient.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(recipient)) {
    return { status: "error", code: "recipient" };
  }
  if (!invoiceEmailConfigured()) {
    return { status: "error", code: "unavailable" };
  }
  try {
    const context = await getSessionContext();
    if (!context) {
      redirect(signInPath("/invoices"));
    }
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt) {
      redirect("/onboarding");
    }
    // Sending by email is part of the paid plan. Issuing the invoice and its PDF stay free.
    if (!(await hasPlanAccess(context.supabase, context.user))) {
      return { status: "error", code: "plan" };
    }
    const language = uiLocale(snapshot.profile.preferredLanguage);
    const invoice = await readInvoice(context.supabase, context.user.id, invoiceId);
    if (!invoice) {
      return { status: "error", code: "save" };
    }
    const original = invoice.rectifiesInvoiceId ? await readInvoice(context.supabase, context.user.id, invoice.rectifiesInvoiceId) : null;
    const emailId = await recordInvoiceEmail(context.supabase, invoiceId, recipient);
    if (!emailId) {
      return { status: "error", code: "limit" };
    }
    const t = invoicesText[language];
    const label = invoiceNumberLabel(invoice.series, invoice.number);
    const kind = invoice.rectifiesInvoiceId ? t.doc.rectifying : t.doc.invoice;
    const pdf = await buildInvoicePdf(invoicePdfInput(invoice, original, language));
    const accepted = await sendInvoiceEmail({
      to: recipient,
      replyTo: context.user.email,
      subject: t.email.subject(kind, label, invoice.issuer.legal_name),
      text: t.email.body({ kind, label, issuer: invoice.issuer.legal_name, payable: formatMoney(invoice.payableMinor, "EUR", language), message }),
      fileName: invoiceFileName(invoice, language),
      pdf,
    });
    if (!accepted) {
      return { status: "error", code: "send" };
    }
    await markInvoiceEmailSent(context.supabase, emailId);
  } catch (error) {
    if (known(error)) {
      return { status: "error", code: "save" };
    }
    throw error;
  }
  revalidatePath(`/invoices/${invoiceId}`);
  return { status: "sent" };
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
