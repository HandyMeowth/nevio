import { emailConfigured, sendEmail } from "@/lib/email/send";

export type InvoiceEmail = {
  to: string;
  /** The user's own address: the client answers them, not NEVIO. */
  replyTo: string;
  subject: string;
  text: string;
  fileName: string;
  pdf: Uint8Array;
};

export function invoiceEmailConfigured(): boolean {
  return emailConfigured();
}

/** Sends one invoice as a PDF attachment. True when the provider accepted it. */
export async function sendInvoiceEmail(email: InvoiceEmail): Promise<boolean> {
  return sendEmail({
    to: email.to,
    replyTo: email.replyTo,
    subject: email.subject,
    text: email.text,
    attachments: [{ fileName: email.fileName, content: email.pdf }],
  });
}
