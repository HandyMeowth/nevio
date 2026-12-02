import { describe, expect, it } from "vitest";
import { decimalToMinor, formatMinor, minorToDecimal } from "@/features/finance/money";

describe("money", () => {
  it("writes minor units as a decimal string without floating point", () => {
    expect(Number("0.29") * 100).not.toBe(29);
    expect(minorToDecimal(0)).toBe("0.00");
    expect(minorToDecimal(5)).toBe("0.05");
    expect(minorToDecimal(-5)).toBe("-0.05");
    expect(minorToDecimal(100)).toBe("1.00");
    expect(minorToDecimal(1250)).toBe("12.50");
    expect(minorToDecimal(-1250)).toBe("-12.50");
    expect(minorToDecimal(29)).toBe("0.29");
    expect(minorToDecimal(1999)).toBe("19.99");
    expect(minorToDecimal(99999999999999)).toBe("999999999999.99");
  });

  it("reads a decimal string back into minor units", () => {
    expect(decimalToMinor("12.50")).toBe(1250);
    expect(decimalToMinor("-12.50")).toBe(-1250);
    expect(decimalToMinor("0.29")).toBe(29);
    expect(decimalToMinor("12.5")).toBe(1250);
    expect(decimalToMinor("0.00")).toBe(0);
    expect(decimalToMinor("1000000000000.00")).toBeNull();
    expect(decimalToMinor("abc")).toBeNull();
  });

  it("formats an English amount from minor units", () => {
    expect(formatMinor(-1250, "EUR")).toBe("-12.50 EUR");
    expect(formatMinor(123456, "USD")).toBe("1,234.56 USD");
    expect(formatMinor(0, "EUR")).toBe("0.00 EUR");
    expect(formatMinor(10000000, "EUR")).toBe("100,000.00 EUR");
  });

  it("rejects a non-integer without echoing it", () => {
    expect(() => minorToDecimal(1.5)).toThrow("The amount is invalid.");
    try {
      minorToDecimal(1.5);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      if (error instanceof Error) {
        expect(error.message).not.toContain("1.5");
      }
    }
  });
});
