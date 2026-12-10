import { describe, expect, it } from "vitest";
import { invoiceRequest, missingInvoices, supplierName } from "@/features/documents/missing-invoices";

const row = (description: string, amountMinor: number, vatTreatment: string | null = "rate_21", category = "telecom_software", bookingDate = "2026-11-10") => ({ description, amountMinor, vatTreatment, category, bookingDate });

describe("supplierName", () => {
  it("reads the same supplier under the bank's noise", () => {
    expect(supplierName("OPENAI *CHATGPT SUBSCR 12/26")).toBe("Openai chatgpt");
    expect(supplierName("Supabase")).toBe("Supabase");
    expect(supplierName("ADOBE CREATIVE CLOUD 12/26")).toBe("Adobe creative");
  });
});

describe("missingInvoices", () => {
  it("groups by supplier, largest first, and counts the VAT inside", () => {
    const result = missingInvoices([row("Vercel Inc.", -2_420), row("Vercel Inc.", -2_420), row("Cursor", -12_100), row("Neon", -3_000, "reverse_non_eu")]);
    expect(result.groups.map((group) => [group.supplier, group.count, group.totalMinor])).toEqual([
      ["Cursor", 1, 12_100],
      ["Vercel inc.", 2, 4_840],
      ["Neon", 1, 3_000],
    ]);
    expect(result.vatAtStakeMinor).toBe(2_100 + 840);
    expect(result.count).toBe(4);
  });

  it("leaves out income and payments that never carry an invoice", () => {
    const result = missingInvoices([row("Cliente", 50_000), row("Cuota TGSS", -30_000, "no_vat", "social_contribution"), row("AEAT", -9_000, null, "tax_payment")]);
    expect(result.groups).toEqual([]);
  });
});

describe("invoiceRequest", () => {
  it("writes a mail the user can send as it is", () => {
    const group = missingInvoices([row("Cursor", -12_100)]).groups[0];
    const mail = invoiceRequest(group, "es", { money: (minor) => `${minor / 100} €`, date: (iso) => iso });
    expect(mail.subject).toBe("Solicitud de factura: Cursor");
    expect(mail.body).toContain("- 2026-11-10: 121 €");
    expect(mail.mailto.startsWith("mailto:?subject=Solicitud")).toBe(true);
  });
});
