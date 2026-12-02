import { describe, expect, it } from "vitest";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";

describe("i18n format", () => {
  it("keeps English money and swaps the separators in Spanish", () => {
    expect(formatMoney(123_456, "EUR", "en")).toBe("1,234.56 EUR");
    expect(formatMoney(123_456, "EUR", "es")).toBe("1.234,56 EUR");
    expect(formatMoney(-123_456_789, "EUR", "es")).toBe("-1.234.567,89 EUR");
    expect(formatMoney(0, "EUR", "es")).toBe("0,00 EUR");
  });

  it("formats a calendar date in each language", () => {
    expect(formatDate("2026-12-02", "en")).toBe("2 Dec 2026");
    expect(formatDate("2026-12-02", "es")).toBe("2 dic 2026");
    expect(formatDate("2026-01-31T10:00:00Z", "es")).toBe("31 ene 2026");
    expect(formatDate("nope", "es")).toBe("Fecha desconocida");
    expect(formatDate("2026-13-01", "en")).toBe("Unknown date");
  });

  it("falls back to English for any other preference", () => {
    expect([uiLocale("es"), uiLocale("en"), uiLocale("fr"), uiLocale(""), uiLocale(null)]).toEqual(["es", "en", "en", "en", "en"]);
  });
});
