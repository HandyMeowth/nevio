/** One invoice, reduced to what the totals need. */
export type InvoiceTotalsRow = {
  issueDate: string;
  /** What the client owes: the total with VAT, minus the withholding. */
  payableMinor: number;
  paid: boolean;
  /** A rectifying invoice is left out: it corrects another one rather than billing again. */
  rectifying: boolean;
};

export type InvoiceTotals = {
  year: number;
  invoicedMinor: number;
  collectedMinor: number;
  pendingMinor: number;
  pendingCount: number;
  /** The issue date of the oldest invoice still unpaid, or null when none is. */
  oldestPendingOn: string | null;
};

/** What was invoiced, collected and is still owed in one year. Counting only: no tax figure. */
export function invoiceTotals(rows: readonly InvoiceTotalsRow[], year: number): InvoiceTotals {
  const prefix = `${year}-`;
  let invoicedMinor = 0;
  let collectedMinor = 0;
  let pendingMinor = 0;
  let pendingCount = 0;
  let oldestPendingOn: string | null = null;
  for (const row of rows) {
    if (row.rectifying || !row.issueDate.startsWith(prefix)) {
      continue;
    }
    invoicedMinor += row.payableMinor;
    if (row.paid) {
      collectedMinor += row.payableMinor;
      continue;
    }
    pendingMinor += row.payableMinor;
    pendingCount += 1;
    if (oldestPendingOn === null || row.issueDate < oldestPendingOn) {
      oldestPendingOn = row.issueDate;
    }
  }
  return { year, invoicedMinor, collectedMinor, pendingMinor, pendingCount, oldestPendingOn };
}
