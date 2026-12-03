import { describe, expect, it } from "vitest";
import { computeInvoice, formatQuantity, invoiceDateAllowed, invoiceNumberLabel, parseQuantity } from "@/features/invoices/amounts";

const line = (description: string, quantity: string, unitPrice: string) => ({ description, quantity, unitPrice });

describe("parseQuantity", () => {
  it("reads whole and decimal quantities with a comma or a dot", () => {
    expect(parseQuantity("1")).toBe(100);
    expect(parseQuantity("1,5")).toBe(150);
    expect(parseQuantity("12.25")).toBe(1225);
  });

  it("refuses zero, negatives, three decimals and text", () => {
    for (const text of ["0", "0,00", "-1", "1,234", "uno", ""]) {
      expect(parseQuantity(text)).toBeNull();
    }
  });
});

describe("computeInvoice", () => {
  it("computes a professional invoice with VAT and withholding", () => {
    const result = computeInvoice({ lines: [line("Consultoría noviembre", "1", "1000,00")], vatTreatment: "rate_21", withholdingPercent: 15 });
    expect(result).toEqual({
      ok: true,
      totals: {
        lines: [{ description: "Consultoría noviembre", quantityHundredths: 100, unitMinor: 100_000, amountMinor: 100_000 }],
        baseMinor: 100_000,
        vatPercent: 21,
        vatMinor: 21_000,
        withholdingPercent: 15,
        withholdingMinor: 15_000,
        totalMinor: 121_000,
        payableMinor: 106_000,
      },
    });
  });

  it("rounds each line and each tax half up, to the cent", () => {
    const result = computeInvoice({ lines: [line("Horas", "1,5", "33,33"), line("Material", "3", "0,05")], vatTreatment: "rate_10", withholdingPercent: 7 });
    expect(result.ok && result.totals).toMatchObject({
      // 1.5 x 33.33 = 49.995, rounded to 50.00. 3 x 0.05 = 0.15.
      baseMinor: 5_015,
      // 10 % of 50.15 = 5.015, rounded to 5.02. 7 % = 3.5105, rounded to 3.51.
      vatMinor: 502,
      withholdingMinor: 351,
      totalMinor: 5_517,
      payableMinor: 5_166,
    });
  });

  it("charges no VAT when the user states there is none", () => {
    const result = computeInvoice({ lines: [line("Servicio exento", "2", "50")], vatTreatment: "no_vat", withholdingPercent: 0 });
    expect(result.ok && result.totals).toMatchObject({ baseMinor: 10_000, vatMinor: 0, withholdingMinor: 0, payableMinor: 10_000 });
  });

  it("says which line is wrong and refuses choices outside the rules", () => {
    expect(computeInvoice({ lines: [], vatTreatment: "rate_21", withholdingPercent: 0 })).toEqual({ ok: false, problem: "no-lines" });
    expect(computeInvoice({ lines: [line("ok", "1", "10"), line("x", "1", "10")], vatTreatment: "rate_21", withholdingPercent: 0 })).toEqual({ ok: false, problem: "description", line: 2 });
    expect(computeInvoice({ lines: [line("Servicio", "0", "10")], vatTreatment: "rate_21", withholdingPercent: 0 })).toEqual({ ok: false, problem: "quantity", line: 1 });
    expect(computeInvoice({ lines: [line("Servicio", "1", "-5")], vatTreatment: "rate_21", withholdingPercent: 0 })).toEqual({ ok: false, problem: "price", line: 1 });
    expect(computeInvoice({ lines: [line("Servicio", "1", "10")], vatTreatment: "rate_5", withholdingPercent: 0 })).toEqual({ ok: false, problem: "vat" });
    expect(computeInvoice({ lines: [line("Servicio", "1", "10")], vatTreatment: "rate_21", withholdingPercent: 19 })).toEqual({ ok: false, problem: "withholding" });
  });
});

describe("labels and dates", () => {
  it("writes the invoice number with its series", () => {
    expect(invoiceNumberLabel("2026", 7)).toBe("2026-0007");
    expect(invoiceNumberLabel("2026", 12345)).toBe("2026-12345");
  });

  it("writes a quantity without trailing zeros", () => {
    expect(formatQuantity(100, ",")).toBe("1");
    expect(formatQuantity(150, ",")).toBe("1,5");
    expect(formatQuantity(1225, ".")).toBe("12.25");
    expect(formatQuantity(105, ",")).toBe("1,05");
  });

  it("allows issue dates only in the year the VAT rule covers", () => {
    expect(invoiceDateAllowed("2026-12-03")).toBe(true);
    expect(invoiceDateAllowed("2027-01-01")).toBe(false);
    expect(invoiceDateAllowed("2025-12-31")).toBe(false);
    expect(invoiceDateAllowed("03/12/2026")).toBe(false);
  });
});
