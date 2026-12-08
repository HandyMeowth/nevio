import { describe, expect, it } from "vitest";
import { euVatNumber, modelo349Summary, type Modelo349Acquisition } from "@/features/taxes/modelo349";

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

describe("key I: services bought from EU businesses", () => {
  const q4 = { from: "2026-10-01", to: "2026-12-31" };
  const pay = (overrides: Partial<Modelo349Acquisition>): Modelo349Acquisition => ({
    bookingDate: "2026-11-06",
    amountMinor: -9_000,
    currency: "EUR",
    vatTreatment: "reverse_eu",
    description: "Anthropic",
    supplierTaxId: "IE4276970QH",
    ...overrides,
  });

  it("sums reverse-charged EU purchases per supplier under key I", () => {
    const summary = modelo349Summary([], q4, [pay({}), pay({ bookingDate: "2026-12-06" }), pay({ vatTreatment: "rate_21" }), pay({ bookingDate: "2026-09-30" })]);
    expect(summary.operators).toEqual([{ vatNumber: "IE4276970QH", name: "Anthropic", country: "IE", key: "I", baseMinor: 18_000, invoices: 2 }]);
    expect(summary.totalMinor).toBe(18_000);
  });

  it("counts the purchases with no EU VAT number apart", () => {
    const summary = modelo349Summary([], q4, [pay({ supplierTaxId: null }), pay({ supplierTaxId: "B12345678" })]);
    expect(summary.operators).toEqual([]);
    expect(summary.acquisitionsWithoutVatNumber).toBe(2);
  });

  it("reads a Greek number as EL", () => {
    expect(euVatNumber("el 123456789")).toBe("EL123456789");
    expect(euVatNumber("US123")).toBeNull();
  });
});
