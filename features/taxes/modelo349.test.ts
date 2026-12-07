import { describe, expect, it } from "vitest";
import { modelo349Summary } from "@/features/taxes/modelo349";

const q4 = { from: "2026-10-01", to: "2026-12-31" };
const invoice = (country: string, taxId: string, amount: number, vat: "no_vat" | "rate_21" = "no_vat", issueDate = "2026-11-03") => ({
  issueDate,
  client: { legalName: `Client ${taxId}`, taxId, country },
  lines: [{ vatTreatment: vat, amountMinor: amount }],
});

describe("Modelo 349", () => {
  it("sums the VAT-free invoices to EU clients per VAT number, with the VIES prefix", () => {
    const summary = modelo349Summary(
      [invoice("FR", "12345678901", 100_000), invoice("FR", "FR12345678901", 50_000), invoice("GR", "123456789", 20_000), invoice("ES", "B12345678", 90_000), invoice("US", "123", 70_000)],
      q4,
    );
    expect(summary.operators.map((item) => [item.vatNumber, item.baseMinor])).toEqual([
      ["FR12345678901", 150_000],
      ["EL123456789", 20_000],
    ]);
    expect(summary.totalMinor).toBe(170_000);
  });

  it("counts EU invoices that carry Spanish VAT and leaves other quarters out", () => {
    const summary = modelo349Summary([invoice("DE", "123", 100_000, "rate_21"), invoice("DE", "456", 100_000, "no_vat", "2026-07-01")], q4);
    expect(summary.operators).toEqual([]);
    expect(summary.withSpanishVat).toBe(1);
  });
});
