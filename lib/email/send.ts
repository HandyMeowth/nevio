import { emailHtml, type EmailAction, type EmailOptions } from "@/lib/email/layout";
import { legalOwner } from "@/lib/legal/owner";

export type OutgoingEmail = {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  /** The one thing to do, as a button in the HTML and a line at the end of the text. */
  action?: EmailAction;
  attachments?: readonly { fileName: string; content: Uint8Array }[];
  /** Header label, title and language of the HTML frame. */
  layout?: EmailOptions;
};

/** True when the mail provider key is set on this server. */
export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends one email through Resend. True when the provider accepted it.
 * The key stays on the server. Nothing about the message is logged.
 */
export async function sendEmail(email: OutgoingEmail): Promise<boolean> {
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
        text: email.action ? `${email.text}\n\n${email.action.label}: ${email.action.url}` : email.text,
        html: emailHtml(email.text, email.action, email.layout),
        attachments: email.attachments?.map((file) => ({ filename: file.fileName, content: Buffer.from(file.content).toString("base64") })),
      }),
      signal: AbortSignal.timeout(20_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
