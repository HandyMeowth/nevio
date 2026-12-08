import { demoInvoices, demoMovements } from "@/features/demo/sample";
import type { SharedData } from "@/features/gestor/services/shares";

export const demoShareToken = "demo";

/**
 * What a gestor sees through a shared link, with Ana's invented figures: for a gestoría deciding
 * whether to work with NEVIO. Nothing here belongs to a real person.
 */
export function demoSharedData(today: string): SharedData {
  const current = demoInvoices(today);
  const quarterStart = current.length > 0 ? `${current[0].issuedOn.slice(0, 5)}${String(Math.floor((Number(current[0].issuedOn.slice(5, 7)) - 1) / 3) * 3 + 1).padStart(2, "0")}-01` : "9999-12-31";
  // Earlier quarters: one invoice behind each client payment, 21% VAT and 15% withheld.
  const earlier = demoMovements(today)
    .filter((row) => row.activityScope === "business" && row.amountMinor > 0 && row.bookingDate < quarterStart)
    .map((row, index) => {
      const baseMinor = Math.round(row.amountMinor / 1.06);
      return {
        series: "2026",
        number: index + 1,
        issueDate: row.bookingDate,
        rectifying: false,
        client: { taxId: "B00000000", legalName: "Estudio Marina SL", country: "ES" },
        withholdingPercent: 15,
        withholdingMinor: Math.round(baseMinor * 0.15),
        lines: [{ amountMinor: baseMinor, vatTreatment: "rate_21" as const }],
        baseMinor,
        vatMinor: Math.round(baseMinor * 0.21),
        totalMinor: row.amountMinor,
      };
    });
  return {
    displayName: "Ana (ejemplo)",
    expiresAt: "2027-03-31T00:00:00Z",
    invoices: [
      ...earlier,
      ...current.map((invoice, index) => {
        // A business client in another EU country: no Spanish VAT, the client accounts for it.
        const foreign = invoice.client === "Nordic Studio AB";
        const vatMinor = foreign ? 0 : invoice.vatMinor;
        return {
          series: "2026",
          number: earlier.length + index + 1,
          issueDate: invoice.issuedOn,
          rectifying: false,
          client: { taxId: foreign ? "SE000000000001" : "B00000000", legalName: invoice.client, country: foreign ? "SE" : "ES" },
          withholdingPercent: invoice.withholdingMinor > 0 ? 15 : 0,
          withholdingMinor: invoice.withholdingMinor,
          lines: [{ amountMinor: invoice.baseMinor, vatTreatment: foreign ? ("no_vat" as const) : ("rate_21" as const) }],
          baseMinor: invoice.baseMinor,
          vatMinor,
          totalMinor: invoice.baseMinor + vatMinor - invoice.withholdingMinor,
        };
      }),
    ],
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
