import { describe, expect, it } from "vitest";
import { deriveInvoiceAmounts, summarizeBusinessInvoices } from "@/features/finance/invoice-amounts";

describe("deriveInvoiceAmounts", () => {
  it("splits a receipt with 21% VAT and a 15% withholding", () => {
    // Invoice: base 1,000.00, VAT 210.00, withholding 150.00, paid 1,060.00.
    expect(deriveInvoiceAmounts({ amountMinor: 106_000, vatTreatment: "rate_21", withholdingPercent: 15 })).toEqual({
      direction: "inflow",
      baseMinor: 100_000,
      vatMinor: 21_000,
      withholdingMinor: 15_000,
      selfAssessedVatMinor: 0,
    });
  });

  it("splits a receipt with 21% VAT and a 7% withholding", () => {
    // Base 1,000.00, VAT 210.00, withholding 70.00, paid 1,140.00.
    expect(deriveInvoiceAmounts({ amountMinor: 114_000, vatTreatment: "rate_21", withholdingPercent: 7 })).toEqual({
      direction: "inflow",
      baseMinor: 100_000,
      vatMinor: 21_000,
      withholdingMinor: 7_000,
      selfAssessedVatMinor: 0,
    });
  });

  it("splits a receipt with VAT and no withholding", () => {
    expect(deriveInvoiceAmounts({ amountMinor: 121_000, vatTreatment: "rate_21", withholdingPercent: 0 })).toEqual({
      direction: "inflow",
      baseMinor: 100_000,
      vatMinor: 21_000,
      withholdingMinor: 0,
      selfAssessedVatMinor: 0,
    });
  });

  it("keeps the whole receipt as base when there is no VAT and no withholding", () => {
    expect(deriveInvoiceAmounts({ amountMinor: 50_000, vatTreatment: "no_vat", withholdingPercent: 0 })).toEqual({
      direction: "inflow",
      baseMinor: 50_000,
      vatMinor: 0,
      withholdingMinor: 0,
      selfAssessedVatMinor: 0,
    });
  });

  it("splits a payment at each rate", () => {
    expect(deriveInvoiceAmounts({ amountMinor: -12_100, vatTreatment: "rate_21", withholdingPercent: null })).toEqual({
      direction: "outflow",
      baseMinor: 10_000,
      vatMinor: 2_100,
      withholdingMinor: 0,
      selfAssessedVatMinor: 0,
    });
    expect(deriveInvoiceAmounts({ amountMinor: -11_000, vatTreatment: "rate_10", withholdingPercent: null })?.vatMinor).toBe(1_000);
    expect(deriveInvoiceAmounts({ amountMinor: -10_400, vatTreatment: "rate_4", withholdingPercent: null })?.vatMinor).toBe(400);
    expect(deriveInvoiceAmounts({ amountMinor: -29_400, vatTreatment: "no_vat", withholdingPercent: null })).toEqual({
      direction: "outflow",
      baseMinor: 29_400,
      vatMinor: 0,
      withholdingMinor: 0,
      selfAssessedVatMinor: 0,
    });
  });

  it("makes the parts add up to the bank amount when the base does not divide evenly", () => {
    const inflow = deriveInvoiceAmounts({ amountMinor: 100_001, vatTreatment: "rate_21", withholdingPercent: 15 });
    expect(inflow && inflow.baseMinor + inflow.vatMinor - inflow.withholdingMinor).toBe(100_001);
    const outflow = deriveInvoiceAmounts({ amountMinor: -5_420, vatTreatment: "rate_10", withholdingPercent: null });
    expect(outflow).toEqual({ direction: "outflow", baseMinor: 4_927, vatMinor: 493, withholdingMinor: 0, selfAssessedVatMinor: 0 });
  });

  it("returns nothing when a detail is missing or not allowed", () => {
    expect(deriveInvoiceAmounts({ amountMinor: 121_000, vatTreatment: null, withholdingPercent: 0 })).toBeNull();
    expect(deriveInvoiceAmounts({ amountMinor: 121_000, vatTreatment: "rate_21", withholdingPercent: null })).toBeNull();
    expect(deriveInvoiceAmounts({ amountMinor: 121_000, vatTreatment: "rate_21", withholdingPercent: 19 })).toBeNull();
    expect(deriveInvoiceAmounts({ amountMinor: -12_100, vatTreatment: "rate_21", withholdingPercent: 15 })).toBeNull();
    expect(deriveInvoiceAmounts({ amountMinor: 0, vatTreatment: "rate_21", withholdingPercent: 0 })).toBeNull();
  });
});

describe("summarizeBusinessInvoices", () => {
  it("adds complete EUR movements and counts the rest apart", () => {
    expect(
      summarizeBusinessInvoices([
        { amountMinor: 106_000, currency: "EUR", vatTreatment: "rate_21", withholdingPercent: 15 },
        { amountMinor: 121_000, currency: "EUR", vatTreatment: "rate_21", withholdingPercent: 0 },
        { amountMinor: -12_100, currency: "EUR", vatTreatment: "rate_21", withholdingPercent: null },
        { amountMinor: -29_400, currency: "EUR", vatTreatment: "no_vat", withholdingPercent: null },
        { amountMinor: 90_000, currency: "EUR", vatTreatment: null, withholdingPercent: null },
        { amountMinor: 90_000, currency: "USD", vatTreatment: "no_vat", withholdingPercent: 0 },
      ]),
    ).toEqual({
      completeMovements: 4,
      incompleteMovements: 1,
      otherCurrencyMovements: 1,
      inflowBaseMinor: 200_000,
      vatChargedMinor: 42_000,
      withholdingMinor: 15_000,
      outflowBaseMinor: 39_400,
      vatPaidMinor: 2_100,
    });
  });
});

describe("reverse charge amounts", () => {
  it("takes the bank amount as the base and self-assesses 21%", () => {
    expect(deriveInvoiceAmounts({ amountMinor: -9_000, vatTreatment: "reverse_eu", withholdingPercent: null })).toEqual({
      direction: "outflow",
      baseMinor: 9_000,
      vatMinor: 0,
      withholdingMinor: 0,
      selfAssessedVatMinor: 1_890,
    });
  });
  it("refuses it on money received", () => {
    expect(deriveInvoiceAmounts({ amountMinor: 9_000, vatTreatment: "reverse_non_eu", withholdingPercent: 0 })).toBeNull();
  });
});
