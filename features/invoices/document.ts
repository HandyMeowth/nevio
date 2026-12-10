import { formatQuantity, groupVat, invoiceNumberLabel } from "@/features/invoices/amounts";
import type { InvoicePdfInput } from "@/features/invoices/pdf";
import { isIntraEuReverseCharge, viesNumber } from "@/features/invoices/eu";
import type { InvoiceRecord } from "@/features/invoices/services/store";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import type { UiLocale } from "@/lib/i18n/locale";

function partyLines(party: InvoiceRecord["issuer"], taxLine: string): string[] {
  const place = `${party.postal_code} ${party.city}${party.country && party.country !== "ES" ? ` (${party.country})` : ""}`;
  return [party.legal_name, taxLine, party.address, place];
}

/**
 * The texts of the PDF of an invoice: the same figures and the same words as the page.
 * `original` is the invoice a rectifying invoice corrects.
 */
export function invoicePdfInput(invoice: InvoiceRecord, original: InvoiceRecord | null, language: UiLocale): InvoicePdfInput {
  const t = invoicesText[language].doc;
  const money = (minor: number) => formatMoney(minor, "EUR", language);
  const groups = groupVat(invoice.lines);
  const percentOf = new Map(groups.map((group) => [group.treatment, group.percent]));
  const reference: string[] = [];
  if (invoice.rectifiesInvoiceId) {
    if (original) {
      reference.push(t.rectifies(invoiceNumberLabel(original.series, original.number), formatDate(original.issueDate, language)));
    }
    reference.push(`${t.reason}: ${invoice.rectificationReason}`);
  }
  const totals: { label: string; value: string; strong?: boolean }[] = [
    { label: t.base, value: money(invoice.baseMinor) },
    ...groups.map((group) => ({
      label: group.treatment === "no_vat" ? t.noVatOn(money(group.baseMinor)) : t.vatOn(group.percent, money(group.baseMinor)),
      value: money(group.vatMinor),
    })),
    { label: t.total, value: money(invoice.totalMinor) },
  ];
  if (invoice.withholdingMinor !== 0) {
    totals.push({ label: t.withholding(invoice.withholdingPercent), value: money(-invoice.withholdingMinor) });
  }
  totals.push({ label: t.payable, value: money(invoice.payableMinor), strong: true });
  // To a business in another EU country without Spanish VAT, both EU VAT numbers go on the invoice.
  const intraEu = isIntraEuReverseCharge(invoice.client.country, invoice.lines.map((line) => line.vatTreatment));
  const issuerTax = intraEu ? `${t.euVatNumber}: ${viesNumber("ES", invoice.issuer.tax_id)}` : `${t.taxId}: ${invoice.issuer.tax_id}`;
  const clientTax = intraEu && invoice.client.country ? `${t.euVatNumber}: ${viesNumber(invoice.client.country, invoice.client.tax_id)}` : `${t.taxId}: ${invoice.client.tax_id}`;
  return {
    title: invoice.rectifiesInvoiceId ? t.rectifying : t.invoice,
    header: [`${t.number}: ${invoiceNumberLabel(invoice.series, invoice.number)}`, `${t.date}: ${formatDate(invoice.issueDate, language)}`],
    reference,
    issuerTitle: t.issuer,
    issuer: partyLines(invoice.issuer, issuerTax),
    clientTitle: t.client,
    client: partyLines(invoice.client, clientTax),
    columns: [t.description, t.quantity, t.unitPrice, t.vatColumn, t.amount],
    rows: invoice.lines.map((line) => ({
      description: line.description,
      quantity: formatQuantity(line.quantityHundredths, language === "es" ? "," : "."),
      unitPrice: money(line.unitMinor),
      vat: line.vatTreatment === "no_vat" ? "-" : `${percentOf.get(line.vatTreatment) ?? 0} %`,
      amount: money(line.amountMinor),
    })),
    totals,
    notes: [invoice.legalNote, invoice.issuer.payment_note ?? ""].filter((note) => note !== ""),
  };
}

/** "Factura-2026-0001.pdf". */
export function invoiceFileName(invoice: InvoiceRecord, language: UiLocale): string {
  return `${invoicesText[language].doc.invoice}-${invoiceNumberLabel(invoice.series, invoice.number)}.pdf`;
}
