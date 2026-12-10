import { describe, expect, it } from "vitest";
import { filingModelsForRegime, relevantFilingModels } from "@/features/reminders/relevance";
import { upcomingDeadlines } from "@/features/taxes/calendar";
import { ruleCatalog } from "@/features/taxes/rules/catalog";
import { quarterlyNeedLabel } from "@/features/gestor/partner";
import { translateLine } from "@/lib/i18n/assumptions";
import { glanceText } from "@/lib/i18n/glance";
import { mobileText } from "@/lib/i18n/mobile";

describe("relevant filing models", () => {
  it("lists 130 and 303 for everyone", () => {
    expect(relevantFilingModels({ businessRows: [], invoices: [] })).toEqual(["130", "303"]);
  });

  it("adds 111, 115 and 349 from what the activity does", () => {
    expect(
      relevantFilingModels({
        businessRows: [
          { category: "rent", amountMinor: -60000 },
          { category: "professional_services", amountMinor: -30000 },
        ],
        invoices: [{ clientCountry: "FR", lines: [{ vatTreatment: "no_vat" }] }],
      }),
    ).toEqual(["111", "115", "130", "303", "349"]);
  });

  it("ignores income in those categories and EU clients charged Spanish VAT", () => {
    expect(
      relevantFilingModels({ businessRows: [{ category: "rent", amountMinor: 60000 }], invoices: [{ clientCountry: "DE", lines: [{ vatTreatment: "rate_21" }] }] }),
    ).toEqual(["130", "303"]);
  });
});

const sharesWindows = "The Modelo 131 shares the Modelo 130's windows, as the 2026 taxpayer calendar lists both in the same window.";

describe("Modelo 131 on the filing calendar", () => {
  it("is in the catalog with the 2026 calendar as its source and a Spanish assumption", () => {
    const rule = ruleCatalog().find((item) => item.id === "es.modelo-131.quarterly-filing-window");
    expect(rule).toBeDefined();
    expect(rule?.sources.map((source) => source.publisher)).toEqual(["Agencia Tributaria"]);
    expect(rule?.sources[0]?.url).toContain("calendario-contribuyente-2026");
    expect(rule?.assumptions).toContain(sharesWindows);
    expect(translateLine(sharesWindows, "es")).not.toBe(sharesWindows);
    expect(translateLine(sharesWindows, "es")).toContain("Modelo 131");
  });

  it("names the 131 under módulos and the 130 otherwise", () => {
    const base = relevantFilingModels({ businessRows: [], invoices: [] });
    const today = "2026-12-02";
    for (const regime of ["direct", "unknown", null] as const) {
      const next = upcomingDeadlines(today, filingModelsForRegime(base, regime))[0];
      expect(next?.model).toBe("130");
      expect(mobileText.es.nextDeadline(`Modelo ${next?.model}`, 3)).toBe("El Modelo 130 vence en 3 días");
      expect(glanceText.es.deadline(next?.model ?? "", next?.period.quarter ?? 4, next?.period.fiscalYear ?? 2026)).toContain("Modelo 130");
      expect(quarterlyNeedLabel("es", false)).toBe("Trimestrales (303 y 130)");
      expect(quarterlyNeedLabel("en", false)).toBe("Quarterly returns (303 and 130)");
    }
    const next = upcomingDeadlines(today, filingModelsForRegime(base, "modules"))[0];
    expect(next?.model).toBe("131");
    expect(upcomingDeadlines(today, filingModelsForRegime(base, "modules")).some((item) => item.model === "130")).toBe(false);
    expect(mobileText.es.nextDeadline(`Modelo ${next?.model}`, 3)).toBe("El Modelo 131 vence en 3 días");
    expect(glanceText.es.deadline(next?.model ?? "", next?.period.quarter ?? 4, next?.period.fiscalYear ?? 2026)).toContain("Modelo 131");
    expect(glanceText.en.deadline(next?.model ?? "", next?.period.quarter ?? 4, next?.period.fiscalYear ?? 2026)).toContain("Modelo 131");
    expect(quarterlyNeedLabel("es", true)).toBe("Trimestrales (303 y 131)");
    expect(quarterlyNeedLabel("en", true)).toBe("Quarterly returns (303 and 131)");
  });
});
