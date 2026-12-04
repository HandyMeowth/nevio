import { groupVat } from "@/features/invoices/amounts";
import type { VatTreatment } from "@/features/finance/invoice-amounts";

/** An invoice reduced to what the quarterly models need. Rectifying invoices carry negative lines. */
export type IssuedInvoice = {
  issueDate: string;
  withholdingMinor: number;
  lines: readonly { vatTreatment: VatTreatment; amountMinor: number }[];
};

/** One VAT rate of one issued invoice, at the date the invoice was issued. */
export type IssuedVatLine = {
  issueDate: string;
  vatTreatment: VatTreatment;
  baseMinor: number;
  vatMinor: number;
};

function inPeriod(date: string, period: { from: string; to: string }): boolean {
  return date >= period.from && date <= period.to;
}

/**
 * The VAT an issued invoice charges, by rate, for the invoices issued inside the period.
 * VAT falls due on the invoice date, not on the day the client pays, so this is what the
 * Modelo 303 counts. A rectifying invoice carries negative lines and lowers the quarter.
 */
export function issuedVatLines(invoices: readonly IssuedInvoice[], period: { from: string; to: string }): IssuedVatLine[] {
  const lines: IssuedVatLine[] = [];
  for (const invoice of invoices) {
    if (!inPeriod(invoice.issueDate, period)) {
      continue;
    }
    for (const group of groupVat(invoice.lines)) {
      lines.push({ issueDate: invoice.issueDate, vatTreatment: group.treatment, baseMinor: group.baseMinor, vatMinor: group.vatMinor });
    }
  }
  return lines;
}

/** What the invoices issued inside the period bring to the Modelo 130: income before VAT and withholdings. */
export function issuedIncomeTotals(
  invoices: readonly IssuedInvoice[],
  period: { from: string; to: string },
): { baseMinor: number; withholdingMinor: number; invoices: number } {
  let baseMinor = 0;
  let withholdingMinor = 0;
  let count = 0;
  for (const invoice of invoices) {
    if (!inPeriod(invoice.issueDate, period)) {
      continue;
    }
    count += 1;
    withholdingMinor += invoice.withholdingMinor;
    for (const group of groupVat(invoice.lines)) {
      baseMinor += group.baseMinor;
    }
  }
  return { baseMinor, withholdingMinor, invoices: count };
}
