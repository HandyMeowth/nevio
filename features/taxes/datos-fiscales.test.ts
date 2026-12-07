import { describe, expect, it } from "vitest";
import { amountMinor, readDatosFiscales } from "@/features/taxes/datos-fiscales";
import { datosFiscalesSample } from "@/features/taxes/fixtures/datos-fiscales-sample";

describe("amountMinor", () => {
  it("reads Spanish amounts", () => {
    expect(amountMinor("61.585,75")).toBe(6_158_575);
    expect(amountMinor("-0,82")).toBe(-82);
    expect(amountMinor(" ")).toBe(0);
    expect(amountMinor("CODIGO: XS1")).toBe(0);
  });
});

describe("readDatosFiscales", () => {
  const data = readDatosFiscales(datosFiscalesSample);

  it("reads the year of the page", () => {
    expect(data.year).toBe(2026);
  });

  it("adds up every employer", () => {
    expect(data.employment).toEqual({
      payers: 2,
      // 30,000 + 400 in kind + 2,000 + 500 sick pay; the payment on account was charged to the employee.
      grossMinor: 3_290_000,
      socialMinor: 203_000,
      // 4,500 + 300 + 50 on sick pay + 100 paid on account.
      withholdingsMinor: 495_000,
    });
  });

  it("adds up the savings income, losses included", () => {
    // Accounts 170, interest 40, dividends 60 - 2, bonds 25 - 5.
    expect(data.savings).toEqual({ baseMinor: 28_800, withholdingsMinor: 5_605, lines: 6 });
  });

  it("reads the quarterly instalments and flags sales to check", () => {
    expect(data.instalmentsMinor).toBe(36_050);
    expect(data.salesToCheck).toBe(1);
  });

  it("reads nothing from unrelated text", () => {
    expect(readDatosFiscales("hola")).toEqual({ year: null, employment: null, savings: null, instalmentsMinor: null, salesToCheck: 0 });
  });

  it("works without the tab layout's empty lines and with Windows line ends", () => {
    expect(readDatosFiscales(datosFiscalesSample.replace(/\n\n/g, "\n").replace(/\n/g, "\r\n")).employment?.grossMinor).toBe(3_290_000);
  });
});
