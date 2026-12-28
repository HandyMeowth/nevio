/** A business payment with no invoice attached. */
export type HuntExpense = { id: string; supplier: string; bookingDate: string; amountMinor: number };

/** A PDF found in the mailbox. */
export type MailAttachment = { messageId: string; attachmentId: string; fileName: string; from: string; subject: string; date: string; sizeBytes: number };

export type InvoiceProposal = { expense: HuntExpense; attachment: MailAttachment };

const day = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) / 86_400_000;

/** An invoice usually arrives a few days around the charge. Outside this window NEVIO proposes nothing. */
export const matchWindow = { before: 7, after: 12 } as const;

/**
 * Pairs each payment with the PDF of the same supplier closest in date. A PDF is proposed for one
 * payment only, and an email gives one PDF only. It never decides: every pair is a proposal the user confirms.
 */
/** Payment emails often carry the invoice and its receipt: two PDFs for one payment. The receipt comes second. */
const isReceipt = (fileName: string) => /^(receipt|recibo|re[cç]u)/i.test(fileName);

/** One PDF for each email: the invoice when there is one, else the first PDF. */
export function onePdfPerEmail(attachments: readonly MailAttachment[]): MailAttachment[] {
  const byMessage = new Map<string, MailAttachment>();
  for (const attachment of attachments) {
    const kept = byMessage.get(attachment.messageId);
    if (!kept || (isReceipt(kept.fileName) && !isReceipt(attachment.fileName))) byMessage.set(attachment.messageId, attachment);
  }
  return [...byMessage.values()];
}

export function proposeInvoices(expenses: readonly HuntExpense[], found: readonly MailAttachment[]): InvoiceProposal[] {
  const attachments = onePdfPerEmail(found);
  const used = new Set<string>();
  const out: InvoiceProposal[] = [];
  for (const expense of [...expenses].sort((a, b) => b.bookingDate.localeCompare(a.bookingDate))) {
    let best: MailAttachment | null = null;
    let bestGap = Infinity;
    for (const attachment of attachments) {
      const key = `${attachment.messageId}:${attachment.attachmentId}`;
      if (used.has(key)) continue;
      const gap = day(attachment.date) - day(expense.bookingDate);
      if (gap < -matchWindow.before || gap > matchWindow.after) continue;
      if (Math.abs(gap) < bestGap) {
        best = attachment;
        bestGap = Math.abs(gap);
      }
    }
    if (best) {
      used.add(`${best.messageId}:${best.attachmentId}`);
      out.push({ expense, attachment: best });
    }
  }
  return out;
}

/** The Gmail search for one supplier's invoices in a year. Only the first word of the name is used. */
export function gmailQuery(supplier: string, year: number): string | null {
  const word = supplier.split(" ")[0]?.replace(/[^\p{L}\p{N}.-]/gu, "") ?? "";
  if (word.length < 3) return null;
  return `"${word}" has:attachment filename:pdf after:${year - 1}/12/20 before:${year + 1}/01/15`;
}

/** What the Documents page says after the user comes back from Google. */
export const gmailNotices = ["connected", "cancelled", "failed", "disconnected", "off"] as const;
export type GmailNotice = (typeof gmailNotices)[number];
export const isGmailNotice = (value: string): value is GmailNotice => (gmailNotices as readonly string[]).includes(value);
