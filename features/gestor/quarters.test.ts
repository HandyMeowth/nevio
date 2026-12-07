import { describe, expect, it } from "vitest";
import { quarterFigures } from "@/features/gestor/quarters";

describe("quarterFigures", () => {
  it("puts invoices and expenses in their quarter", () => {
    const quarters = quarterFigures({
      invoices: [
        { series: "A", number: 1, issueDate: "2026-02-10", rectifying: false, client: { taxId: "B1", legalName: "X" }, withholdingPercent: 15, withholdingMinor: 15_000, lines: [], baseMinor: 100_000, vatMinor: 21_000, totalMinor: 106_000 },
      ],
      movements: [
        { bookingDate: "2026-02-12", amountMinor: -12_100, currency: "EUR", category: "telecom_software", vatTreatment: "rate_21", withholdingPercent: null, description: "Adobe", supplierTaxId: null, supplierInvoiceNumber: null },
        { bookingDate: "2026-05-12", amountMinor: -5_000, currency: "EUR", category: "other_expense", vatTreatment: null, withholdingPercent: null, description: "Sin IVA", supplierTaxId: null, supplierInvoiceNumber: null },
        { bookingDate: "2026-05-13", amountMinor: 50_000, currency: "EUR", category: "client_receipt", vatTreatment: "rate_21", withholdingPercent: 15, description: "Cobro", supplierTaxId: null, supplierInvoiceNumber: null },
      ],
    });
    expect(quarters[0]).toMatchObject({ invoices: 1, incomeBaseMinor: 100_000, vatChargedMinor: 21_000, withholdingMinor: 15_000, expenseBaseMinor: 10_000, vatPaidMinor: 2_100, incompleteExpenses: 0 });
    expect(quarters[1]).toMatchObject({ invoices: 0, expenseBaseMinor: 0, incompleteExpenses: 1 });
  });
});
