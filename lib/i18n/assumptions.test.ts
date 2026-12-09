import { describe, expect, it } from "vitest";
import { estimateModelo130 } from "@/features/taxes/modelo130";
import { estimateModelo303 } from "@/features/taxes/modelo303";
import { ruleCatalog } from "@/features/taxes/rules/catalog";
import { translateLine } from "@/lib/i18n/assumptions";

describe("translateLine", () => {
  it("keeps English as it is and shows an unknown line unchanged", () => {
    expect(translateLine("This is an estimate. NEVIO files nothing.", "en")).toBe("This is an estimate. NEVIO files nothing.");
    expect(translateLine("This is an estimate. NEVIO files nothing.", "es")).toBe("Es una estimación. NEVIO no presenta nada.");
    expect(translateLine("A brand new assumption.", "es")).toBe("A brand new assumption.");
  });

  it("has a Spanish text for every assumption of the Modelo 303 estimate", () => {
    const result = estimateModelo303({ year: 2026, quarter: 4, rows: [], earlierCreditsMinor: 0, calculatedOn: "2026-12-02" });
    if (!result.ok) {
      throw new Error(result.message);
    }
    for (const line of result.estimate.assumptions) {
      expect(translateLine(line, "es"), line).not.toBe(line);
    }
  });

  it("has a Spanish text for every assumption of the Modelo 130 estimate, with and without the flat item", () => {
    for (const simplified of [true, false]) {
      const result = estimateModelo130({
        fiscalYear: 2026,
        quarter: 4,
        incomeMinor: 100_000,
        deductibleExpensesMinor: 0,
        simplifiedModality: simplified,
        withholdingsMinor: 0,
        earlierBox07: [{ filed: false }, { filed: false }, { filed: false }],
        unusedNegativeResultsMinor: 0,
        priorYear: { kind: "no-activity" },
        calculatedOn: "2026-12-02",
      });
      if (!result.ok) {
        throw new Error(result.message);
      }
      for (const line of result.estimate.assumptions) {
        expect(translateLine(line, "es"), line).not.toBe(line);
      }
      for (const rule of result.estimate.rules) {
        if (rule.pendingLegalBasis) {
          expect(translateLine(rule.pendingLegalBasis.reason, "es")).not.toBe(rule.pendingLegalBasis.reason);
        }
      }
    }
  });

  /**
   * The page that justifies every figure is Spanish. It once showed 85 of its 136 assumptions in
   * English, because the earlier tests only covered the Modelo 303 and the Modelo 130, and the
   * community scales and the allowances were never looked at. This covers the whole catalog.
   */
  it("has a Spanish text for every assumption of every rule in the catalog", () => {
    const untranslated: string[] = [];
    for (const rule of ruleCatalog()) {
      for (const line of rule.assumptions) {
        if (translateLine(line, "es") === line) {
          untranslated.push(`${rule.id}: ${line}`);
        }
      }
      const reason = rule.pendingLegalBasis?.reason;
      if (reason && translateLine(reason, "es") === reason) {
        untranslated.push(`${rule.id} (pending): ${reason}`);
      }
    }
    expect(untranslated, untranslated.join("\n")).toEqual([]);
  });

  it("translates the ministry table sentence of every community scale", () => {
    expect(
      translateLine("Taken from the ministry's own table 117 of chapter IV, checked band by band: each printed quota follows from the band below it.", "es"),
    ).toContain("tabla 117 del capítulo IV");
  });
});
