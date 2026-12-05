import { describe, expect, it } from "vitest";
import { suggestModelo130 } from "@/features/taxes/modelo130-suggestion";

const eur = "EUR";

describe("suggestModelo130", () => {
  it("adds income, expenses and withholdings from labelled business movements", () => {
    expect(
      suggestModelo130([
        // Base 1,000.00 at 21% with 15% withheld.
        { amountMinor: 106_000, currency: eur, vatTreatment: "rate_21", withholdingPercent: 15, category: "client_receipt" },
        // Base 500.00, no VAT, nothing withheld.
        { amountMinor: 50_000, currency: eur, vatTreatment: "no_vat", withholdingPercent: 0, category: "other_income" },
        // Software 121.00 at 21%: base 100.00.
        { amountMinor: -12_100, currency: eur, vatTreatment: "rate_21", withholdingPercent: null, category: "telecom_software" },
        // Social contribution 294.00, no VAT.
        { amountMinor: -29_400, currency: eur, vatTreatment: "no_vat", withholdingPercent: null, category: "social_contribution" },
      ]),
    ).toEqual({
      incomeMinor: 150_000,
      expensesMinor: 39_400,
      withholdingsMinor: 15_000,
      contributionsMinor: 29_400,
      counts: { used: 4, missingDetails: 0, otherCurrency: 0, otherLabel: 0 },
    });
  });

  it("leaves out tax payments, salary, transfers, refunds, loans and unlabeled movements", () => {
    const row = { currency: eur, vatTreatment: "no_vat" as const };
    expect(
      suggestModelo130([
        { ...row, amountMinor: -50_000, withholdingPercent: null, category: "tax_payment" },
        { ...row, amountMinor: 210_000, withholdingPercent: 0, category: "salary" },
        { ...row, amountMinor: -10_000, withholdingPercent: null, category: "own_account_transfer" },
        { ...row, amountMinor: 3_590, withholdingPercent: 0, category: "refund" },
        { ...row, amountMinor: 100_000, withholdingPercent: 0, category: "loan" },
        { ...row, amountMinor: -1_000, withholdingPercent: null, category: "uncategorized" },
        // An income label on a payment, and an expense label on a receipt, are not counted either.
        { ...row, amountMinor: -1_000, withholdingPercent: null, category: "client_receipt" },
        { ...row, amountMinor: 1_000, withholdingPercent: 0, category: "meals" },
      ]),
    ).toEqual({
      incomeMinor: 0,
      expensesMinor: 0,
      withholdingsMinor: 0,
      contributionsMinor: 0,
      counts: { used: 0, missingDetails: 0, otherCurrency: 0, otherLabel: 8 },
    });
  });

  it("counts movements without details or in another currency apart", () => {
    expect(
      suggestModelo130([
        { amountMinor: 121_000, currency: eur, vatTreatment: null, withholdingPercent: null, category: "client_receipt" },
        { amountMinor: 121_000, currency: "USD", vatTreatment: "rate_21", withholdingPercent: 0, category: "client_receipt" },
      ])?.counts,
    ).toEqual({ used: 0, missingDetails: 1, otherCurrency: 1, otherLabel: 0 });
  });
});

describe("issued invoices in the Modelo 130 suggestion", () => {
  it("adds the income and the withholdings of the invoices to the movements", () => {
    const suggestion = suggestModelo130([], { baseMinor: 300_000, withholdingMinor: 45_000, invoices: 2 });
    expect(suggestion).not.toBeNull();
    expect(suggestion?.incomeMinor).toBe(300_000);
    expect(suggestion?.withholdingsMinor).toBe(45_000);
    expect(suggestion?.counts.used).toBe(2);
  });

  it("changes nothing when no invoice is given", () => {
    expect(suggestModelo130([])).toEqual(suggestModelo130([], { baseMinor: 0, withholdingMinor: 0, invoices: 0 }));
  });
});
