/**
 * Which bank movement paid which invoice, by fixed rules. No guess on names or descriptions:
 * a movement is a candidate when it is money received, of exactly the amount to receive,
 * dated on or after the invoice, and not already linked to an invoice.
 */

export type UnpaidInvoice = { id: string; issueDate: string; payableMinor: number };

export type Inflow = { id: string; bookingDate: string; amountMinor: number; description: string };

export type PaymentProposal = {
  invoiceId: string;
  /** Oldest first. */
  candidates: Inflow[];
  /** True when this invoice has one candidate and that movement fits no other invoice. */
  sure: boolean;
};

export function proposePayments(invoices: readonly UnpaidInvoice[], inflows: readonly Inflow[], linkedTransactionIds: ReadonlySet<string>): PaymentProposal[] {
  const free = inflows.filter((inflow) => inflow.amountMinor > 0 && !linkedTransactionIds.has(inflow.id));
  const fits = new Map<string, number>();
  const found = invoices
    .filter((invoice) => invoice.payableMinor > 0)
    .map((invoice) => {
      const candidates = free
        .filter((inflow) => inflow.amountMinor === invoice.payableMinor && inflow.bookingDate >= invoice.issueDate)
        .sort((a, b) => (a.bookingDate === b.bookingDate ? a.id.localeCompare(b.id) : a.bookingDate.localeCompare(b.bookingDate)));
      for (const candidate of candidates) {
        fits.set(candidate.id, (fits.get(candidate.id) ?? 0) + 1);
      }
      return { invoiceId: invoice.id, candidates };
    })
    .filter((proposal) => proposal.candidates.length > 0);
  return found.map((proposal) => {
    const only = proposal.candidates.length === 1 ? proposal.candidates[0] : undefined;
    return { ...proposal, sure: only !== undefined && fits.get(only.id) === 1 };
  });
}
