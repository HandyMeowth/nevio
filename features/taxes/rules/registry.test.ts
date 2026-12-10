import { describe, expect, it } from "vitest";
import { createRuleRegistry, RuleRegistryError } from "@/features/taxes/rules/registry";
import { modelo130FilingWindow, modelo131FilingWindow, modelo303FilingWindow, spainFilingRegistry } from "@/features/taxes/rules/es/filing-deadlines";
import type { TaxRule } from "@/features/taxes/rules/types";

function sample(overrides: Partial<TaxRule<{ label: string }>> & Pick<TaxRule<{ label: string }>, "id" | "subject" | "validFrom">): TaxRule<{ label: string }> {
  return {
    jurisdiction: "ES",
    version: "1",
    validTo: null,
    value: { label: "sample" },
    sources: [
      {
        title: "Sample source",
        publisher: "Agencia Tributaria",
        url: "https://sede.agenciatributaria.gob.es/example",
        consultedOn: "2026-12-02",
      },
    ],
    assumptions: ["Public holidays are not handled."],
    status: "reviewed",
    ...overrides,
  };
}

describe("rule registry", () => {
  it("returns the rule whose period contains the date", () => {
    const early = sample({ id: "early", subject: "window", validFrom: "2025-01-01", validTo: "2025-12-31", version: "2025" });
    const later = sample({ id: "later", subject: "window", validFrom: "2026-01-01", validTo: null, version: "2026", status: "active" });
    const registry = createRuleRegistry([early, later]);

    expect(registry.applicable("window", "2025-01-01")?.id).toBe("early");
    expect(registry.applicable("window", "2025-12-31")?.id).toBe("early");
    expect(registry.applicable("window", "2026-01-01")?.version).toBe("2026");
    expect(registry.applicable("window", "2099-06-01")?.id).toBe("later");
    expect(registry.applicable("window", "2024-12-31")).toBeNull();
    expect(registry.applicable("other", "2026-01-01")).toBeNull();
  });

  it("keeps a superseded rule available for its own period and ignores a draft", () => {
    const draft = sample({ id: "draft", subject: "draft-only", validFrom: "2026-01-01", status: "draft", sources: [], assumptions: [] });
    const oldRule = sample({ id: "old", subject: "window", validFrom: "2025-01-01", validTo: "2025-12-31", status: "superseded" });
    const registry = createRuleRegistry([draft, oldRule]);

    expect(registry.applicable("draft-only", "2026-06-01")).toBeNull();
    expect(registry.applicable("window", "2025-06-01")).toMatchObject({ id: "old", status: "superseded" });
  });

  it("refuses overlapping periods for the same subject and allows the next day", () => {
    const left = sample({ id: "left", subject: "window", validFrom: "2026-01-01", validTo: "2026-12-31" });
    const overlap = sample({ id: "right", subject: "window", validFrom: "2026-12-31", validTo: null });
    expect(() => createRuleRegistry([left, overlap])).toThrow(RuleRegistryError);
    expect(() => createRuleRegistry([left, overlap])).toThrow(/overlap for subject window/);

    const adjacent = sample({ id: "next", subject: "window", validFrom: "2027-01-01", validTo: null });
    expect(createRuleRegistry([left, adjacent]).rules).toHaveLength(2);

    const otherSubject = sample({ id: "other", subject: "other", validFrom: "2026-01-01", validTo: "2026-12-31" });
    expect(createRuleRegistry([left, otherSubject]).rules).toHaveLength(2);
  });

  it("keeps a pending legal basis on the rule", () => {
    const pending = sample({
      id: "pending",
      subject: "pending",
      validFrom: "2027-01-01",
      pendingLegalBasis: { reason: "The decree-law is still within the validation window.", recheckOn: "2027-01-15" },
    });
    const found = createRuleRegistry([pending]).applicable("pending", "2027-02-01");
    expect(found?.pendingLegalBasis).toEqual({
      reason: "The decree-law is still within the validation window.",
      recheckOn: "2027-01-15",
    });
  });
});

describe("Spain filing windows", () => {
  it("registers reviewed Modelo 130 and 303 windows from the consulted Agencia Tributaria pages", () => {
    expect(spainFilingRegistry.rules.map((rule) => rule.status)).toEqual(["reviewed", "reviewed", "reviewed", "reviewed", "reviewed", "reviewed"]);
    for (const rule of [modelo130FilingWindow, modelo303FilingWindow]) {
      expect(rule.jurisdiction).toBe("ES");
      expect(rule.validFrom).toBe("2025-01-01");
      expect(rule.validTo).toBeNull();
      expect(rule.pendingLegalBasis).toBeUndefined();
      expect(rule.assumptions.join(" ")).toMatch(/public holidays are not handled/i);
      expect(rule.value.weekendDays).toEqual(["saturday", "sunday"]);
      expect(rule.value.whenDeadlineIsNotAWorkingDay).toBe("next-working-day");
      expect(rule.value.officialCalendarFiscalYears).toEqual([2026]);
      expect(rule.sources.every((source) => source.publisher === "Agencia Tributaria" && source.consultedOn === "2026-12-02")).toBe(true);
    }

    expect(modelo130FilingWindow.sources.map((source) => source.url)).toEqual([
      "https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/plazos-declaracion-ingreso.html",
      "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
    ]);
    expect(modelo303FilingWindow.sources.map((source) => source.url)).toEqual([
      "https://sede.agenciatributaria.gob.es/Sede/iva/presentar-declaracion-iva-modelo-303/plazo-presentacion-modelo-303.html",
      "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
    ]);
    expect(modelo130FilingWindow.value.windows).toEqual(modelo131FilingWindow.value.windows);
    expect(modelo131FilingWindow.sources.map((source) => source.url)).toEqual([
      "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
    ]);
    expect(modelo131FilingWindow.assumptions).toContain(
      "The Modelo 131 shares the Modelo 130's windows, as the 2026 taxpayer calendar lists both in the same window.",
    );
    expect(JSON.stringify(spainFilingRegistry.rules)).not.toMatch(/%|EUR/);
  });

  it("resolves the reviewed window on a date inside the open period", () => {
    const rule = spainFilingRegistry.applicable("modelo-130.quarterly-filing-window", "2026-12-02");
    expect(rule?.id).toBe("es.modelo-130.quarterly-filing-window");
    expect(rule?.version).toBe("2026-12-02");
    expect(spainFilingRegistry.applicable("modelo-130.quarterly-filing-window", "2024-12-31")).toBeNull();
  });
});
