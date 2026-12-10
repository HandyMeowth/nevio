import { describe, expect, it } from "vitest";
import { filingModelsForRegime, filingModelsForVatRegime, modelo303DeadlineNote, relevantFilingModels } from "@/features/reminders/relevance";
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

  it("keeps every deadline model and notes the Modelo 303 outside the general VAT regime", () => {
    const base = relevantFilingModels({ businessRows: [], invoices: [] });
    const today = "2026-12-02";
    const es = "NEVIO no prepara el Modelo 303 en tu régimen de IVA. Si estás obligado a presentarlo, la fecha es esta.";
    const en = "NEVIO does not prepare the Modelo 303 in your VAT regime. If you have to file it, this is the date.";
    for (const regime of ["direct", "unknown", null, "modules"] as const) {
      const models = filingModelsForRegime(base, regime).slice().sort();
      const named = [...new Set(upcomingDeadlines(today, models).map((item) => item.model))].sort();
      expect(named).toEqual(models);
      expect(named).toContain("303");
    }
    for (const vat of ["simplificado", "agricultura", "other"] as const) {
      expect(modelo303DeadlineNote(vat, "es")).toBe(es);
      expect(modelo303DeadlineNote(vat, "en")).toBe(en);
      expect(filingModelsForRegime(base, "direct")).toEqual(["130", "303"]);
      expect(filingModelsForRegime(base, "modules")).toEqual(["131", "303"]);
    }
    for (const vat of ["general", "unknown", null] as const) {
      expect(modelo303DeadlineNote(vat, "es")).toBeNull();
      expect(modelo303DeadlineNote(vat, "en")).toBeNull();
    }
  });

  it("drops the quarterly Modelo 303 only when every activity is under the equivalence surcharge", () => {
    const base = relevantFilingModels({ businessRows: [], invoices: [] });
    const today = "2026-12-10";
    expect(filingModelsForVatRegime(base, ["recargo_equivalencia"], today)).toEqual(["130"]);
    expect(filingModelsForVatRegime(filingModelsForRegime(base, "modules"), ["recargo_equivalencia"], today)).toEqual(["131"]);
    expect(upcomingDeadlines(today, filingModelsForVatRegime(base, ["recargo_equivalencia"], today)).some((item) => item.model === "303")).toBe(false);
    for (const regimes of [[], [null], ["unknown"], ["general"], ["simplificado"], ["agricultura"], ["other"], ["recargo_equivalencia", "general"], ["recargo_equivalencia", null]] as const) {
      expect(filingModelsForVatRegime(base, regimes, today)).toEqual(["130", "303"]);
    }
    // Before the rule's first year there is no rule to lean on: the 303 stays.
    expect(filingModelsForVatRegime(base, ["recargo_equivalencia"], "2025-12-31")).toEqual(["130", "303"]);
    expect(filingModelsForVatRegime(["111", "303", "349"], ["recargo_equivalencia"], today)).toEqual(["111", "349"]);
  });

  it("says why the Modelo 303 is gone under the equivalence surcharge, with the 309 and the source", () => {
    for (const locale of ["es", "en"] as const) {
      const note = modelo303DeadlineNote("recargo_equivalencia", locale) ?? "";
      expect(note).toContain("Modelo 303");
      expect(note).toContain("Modelo 309");
      expect(note).toContain("Agencia Tributaria");
    }
    const rule = ruleCatalog().find((item) => item.id === "es.vat.recargo-equivalencia.filing");
    expect(rule?.topic).toBe("vat");
    expect(rule?.sources.map((source) => source.publisher)).toEqual(["Agencia Tributaria"]);
    for (const line of rule?.assumptions ?? []) {
      expect(translateLine(line, "es")).not.toBe(line);
    }
  });
});
