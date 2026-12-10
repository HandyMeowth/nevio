import { describe, expect, it } from "vitest";
import { monthlyPriceMinor, yearlyPriceMinor } from "@/features/billing/plan";
import { landingText } from "@/lib/i18n/landing";

/**
 * The landing page states the price in sentences, far from features/billing/plan.ts where it is set.
 * A price changed there and not here would sell one amount and charge another: this test fails first.
 */
describe("landing prices", () => {
  const monthly = (monthlyPriceMinor / 100).toFixed(2);
  const yearly = String(yearlyPriceMinor / 100);

  it("state the plan's monthly and yearly price in both languages", () => {
    const figures = { en: monthly, es: monthly.replace(".", ",") };
    for (const locale of ["en", "es"] as const) {
      const t = landingText[locale];
      for (const text of [t.priceLine, t.pricesBody]) {
        expect(text, text).toContain(figures[locale]);
        expect(text, text).toContain(`${yearly} EUR`);
      }
      expect(JSON.stringify(t.compareRows)).toContain(figures[locale]);
    }
  });
});
