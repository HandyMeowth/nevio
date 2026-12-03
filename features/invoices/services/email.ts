import { legalOwner } from "@/lib/legal/owner";

export type InvoiceEmail = {
  to: string;
  /** The user's own address: the client answers them, not NEVIO. */
  replyTo: string;
  subject: string;
  text: string;
  fileName: string;
  pdf: Uint8Array;
};

/** True when the mail provider key is set on this server. */
export function invoiceEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends one invoice through Resend. True when the provider accepted it.
 * The key stays on the server. Nothing about the message is logged.
 */
export async function sendInvoiceEmail(email: InvoiceEmail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return false;
  }
  const from = process.env.INVOICE_EMAIL_FROM || `NEVIO <${legalOwner.email}>`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email.to],
        reply_to: email.replyTo || undefined,
        subject: email.subject,
        text: email.text,
        attachments: [{ filename: email.fileName, content: Buffer.from(email.pdf).toString("base64") }],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
