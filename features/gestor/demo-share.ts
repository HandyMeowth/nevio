import { demoInvoices, demoMovements } from "@/features/demo/sample";
import type { SharedData } from "@/features/gestor/services/shares";

export const demoShareToken = "demo";

/**
 * What a gestor sees through a shared link, with Ana's invented figures: for a gestoría deciding
 * whether to work with NEVIO. Nothing here belongs to a real person.
 */
export function demoSharedData(today: string): SharedData {
  return {
    displayName: "Ana (ejemplo)",
    expiresAt: "2027-03-31T00:00:00Z",
    invoices: demoInvoices(today).map((invoice) => {
      const [series, number] = [invoice.number.slice(0, 4), Number(invoice.number.slice(5))];
      const foreign = invoice.client === "Nordic Studio AB";
      return {
        series,
        number,
        issueDate: invoice.issuedOn,
        rectifying: false,
        client: { taxId: foreign ? "SE000000000001" : "B00000000", legalName: invoice.client, country: foreign ? "SE" : "ES" },
        withholdingPercent: invoice.withholdingMinor > 0 ? 15 : 0,
        withholdingMinor: invoice.withholdingMinor,
        lines: [{ amountMinor: invoice.baseMinor, vatTreatment: "rate_21" as const }],
        baseMinor: invoice.baseMinor,
        vatMinor: invoice.vatMinor,
        totalMinor: invoice.totalMinor,
      };
    }),
    movements: demoMovements(today)
      .filter((row) => row.activityScope === "business")
      .map((row) => ({
        bookingDate: row.bookingDate,
        amountMinor: row.amountMinor,
        currency: row.currency,
        category: row.category,
        vatTreatment: row.vatTreatment,
        withholdingPercent: row.withholdingPercent,
        description: row.description,
        supplierTaxId: null,
        supplierInvoiceNumber: null,
      })),
  };
}
