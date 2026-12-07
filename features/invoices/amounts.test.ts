import { describe, expect, it } from "vitest";
import { computeInvoice, formatQuantity, invoiceDateAllowed, invoiceNumberLabel, parseQuantity, reversedLines, sameLines } from "@/features/invoices/amounts";

const line = (description: string, quantity: string, unitPrice: string, vatTreatment = "rate_21") => ({ description, quantity, unitPrice, vatTreatment });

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
    const result = computeInvoice({ lines: [line("Consultoría noviembre", "1", "1000,00")], withholdingPercent: 15 });
    expect(result).toEqual({
      ok: true,
      totals: {
        lines: [{ description: "Consultoría noviembre", quantityHundredths: 100, unitMinor: 100_000, amountMinor: 100_000, vatTreatment: "rate_21" }],
        baseMinor: 100_000,
        vatTreatment: "rate_21",
        vat: [{ treatment: "rate_21", percent: 21, baseMinor: 100_000, vatMinor: 21_000 }],
        vatMinor: 21_000,
        withholdingPercent: 15,
        withholdingMinor: 15_000,
        totalMinor: 121_000,
        payableMinor: 106_000,
      },
    });
  });

  it("rounds each line and each tax half up, to the cent", () => {
    const result = computeInvoice({ lines: [line("Horas", "1,5", "33,33", "rate_10"), line("Material", "3", "0,05", "rate_10")], withholdingPercent: 7 });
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
    const result = computeInvoice({ lines: [line("Servicio exento", "2", "50", "no_vat")], withholdingPercent: 0 });
    expect(result.ok && result.totals).toMatchObject({ baseMinor: 10_000, vatMinor: 0, withholdingMinor: 0, payableMinor: 10_000 });
  });

  it("applies each VAT rate to the sum of its own lines", () => {
    const result = computeInvoice({
      lines: [line("Servicio", "1", "100,05"), line("Libro", "1", "10,05", "rate_4"), line("Otro servicio", "1", "0,05"), line("Formación exenta", "1", "50", "no_vat")],
      withholdingPercent: 15,
    });
    expect(result.ok && result.totals).toMatchObject({
      baseMinor: 16_015,
      vatTreatment: "mixed",
      vat: [
        // 21 % of 100.10 = 21.021, rounded to 21.02: the rate is applied to the sum, not line by line.
        { treatment: "rate_21", percent: 21, baseMinor: 10_010, vatMinor: 2_102 },
        // 4 % of 10.05 = 0.402, rounded to 0.40.
        { treatment: "rate_4", percent: 4, baseMinor: 1_005, vatMinor: 40 },
        { treatment: "no_vat", percent: 0, baseMinor: 5_000, vatMinor: 0 },
      ],
      vatMinor: 2_142,
      // 15 % of 160.15 = 24.0225, rounded to 24.02.
      withholdingMinor: 2_402,
      totalMinor: 18_157,
      payableMinor: 15_755,
    });
  });

  it("says which line is wrong and refuses choices outside the rules", () => {
    expect(computeInvoice({ lines: [], withholdingPercent: 0 })).toEqual({ ok: false, problem: "no-lines" });
    expect(computeInvoice({ lines: [line("ok", "1", "10"), line("x", "1", "10")], withholdingPercent: 0 })).toEqual({ ok: false, problem: "description", line: 2 });
    expect(computeInvoice({ lines: [line("Servicio", "0", "10")], withholdingPercent: 0 })).toEqual({ ok: false, problem: "quantity", line: 1 });
    expect(computeInvoice({ lines: [line("Servicio", "1", "-5")], withholdingPercent: 0 })).toEqual({ ok: false, problem: "price", line: 1 });
    expect(computeInvoice({ lines: [line("Servicio", "1", "10", "rate_5")], withholdingPercent: 0 })).toEqual({ ok: false, problem: "vat", line: 1 });
    expect(computeInvoice({ lines: [line("Servicio", "1", "10")], withholdingPercent: 19 })).toEqual({ ok: false, problem: "withholding" });
  });
});

describe("rectifying invoices", () => {
  const original = computeInvoice({ lines: [line("Horas", "1,5", "33,33", "rate_10"), line("Material", "3", "0,05"), line("Curso", "1", "50", "no_vat")], withholdingPercent: 7 });

  it("mirrors the invoice to the cent when its lines are reversed", () => {
    if (!original.ok) {
      throw new Error("the original invoice should compute");
    }
    const reversed = computeInvoice({ lines: reversedLines(original.totals.lines), withholdingPercent: 7, mode: "rectifying" });
    expect(reversed.ok && reversed.totals).toMatchObject({
      baseMinor: -original.totals.baseMinor,
      vatMinor: -original.totals.vatMinor,
      withholdingMinor: -original.totals.withholdingMinor,
      totalMinor: -original.totals.totalMinor,
      payableMinor: -original.totals.payableMinor,
    });
    expect(reversed.ok && reversed.totals.vat.map((group) => group.vatMinor)).toEqual(original.totals.vat.map((group) => 0 - group.vatMinor));
  });

  it("writes reversed lines the form reads back", () => {
    expect(reversedLines([{ description: "Horas", quantityHundredths: 150, unitMinor: 123_405, amountMinor: 185_108, vatTreatment: "rate_21" }])).toEqual([
      { description: "Horas", quantity: "1,5", unitPrice: "-1234,05", vatTreatment: "rate_21" },
    ]);
  });

  it("accepts a partial correction in either direction, and refuses one that corrects nothing", () => {
    const lower = computeInvoice({ lines: [line("Descuento acordado", "1", "-100,00")], withholdingPercent: 15, mode: "rectifying" });
    expect(lower.ok && lower.totals).toMatchObject({ baseMinor: -10_000, vatMinor: -2_100, withholdingMinor: -1_500, totalMinor: -12_100, payableMinor: -10_600 });
    const higher = computeInvoice({ lines: [line("Horas no facturadas", "2", "50")], withholdingPercent: 0, mode: "rectifying" });
    expect(higher.ok && higher.totals).toMatchObject({ baseMinor: 10_000, payableMinor: 12_100 });
    expect(computeInvoice({ lines: [line("Sale", "1", "-10"), line("Entra", "1", "10")], withholdingPercent: 0, mode: "rectifying" })).toEqual({ ok: false, problem: "amount" });
  });

  it("keeps negative prices out of an ordinary invoice", () => {
    expect(computeInvoice({ lines: [line("Servicio", "1", "-5")], withholdingPercent: 0 })).toEqual({ ok: false, problem: "price", line: 1 });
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

  it("allows issue dates only in the years a VAT rule covers", () => {
    expect(invoiceDateAllowed("2026-12-03")).toBe(true);
    expect(invoiceDateAllowed("2027-01-01")).toBe(true);
    expect(invoiceDateAllowed("2028-01-01")).toBe(false);
    expect(invoiceDateAllowed("2025-12-31")).toBe(false);
    expect(invoiceDateAllowed("03/12/2026")).toBe(false);
  });
});

describe("sameLines", () => {
  it("keeps the lines as they are, ready for the next invoice", () => {
    const lines = [
      { description: "Sesión", quantityHundredths: 250, unitMinor: 40_000, amountMinor: 100_000, vatTreatment: "rate_21" as const },
      { description: "Licencia", quantityHundredths: 100, unitMinor: 25_000, amountMinor: 25_000, vatTreatment: "no_vat" as const },
    ];
    expect(sameLines(lines)).toEqual([
      { description: "Sesión", quantity: "2,5", unitPrice: "400,00", vatTreatment: "rate_21" },
      { description: "Licencia", quantity: "1", unitPrice: "250,00", vatTreatment: "no_vat" },
    ]);
  });

  it("is the mirror of reversedLines on the price", () => {
    const lines = [{ description: "x", quantityHundredths: 100, unitMinor: 1_000, amountMinor: 1_000, vatTreatment: "rate_21" as const }];
    expect(sameLines(lines)[0]?.unitPrice).toBe("10,00");
    expect(reversedLines(lines)[0]?.unitPrice).toBe("-10,00");
  });
});
