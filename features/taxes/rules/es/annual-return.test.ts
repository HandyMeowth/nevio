import { describe, expect, it } from "vitest";
import { annualReturnRegistry, annualReturnSubject } from "@/features/taxes/rules/es/annual-return";
import { translateLine } from "@/lib/i18n/assumptions";

describe("yearly income tax return", () => {
  it("states the form and the last published filing period", () => {
    const rule = annualReturnRegistry.applicable(annualReturnSubject, "2026-12-03");
    expect(rule?.value).toEqual({ form: "D-100", lastCampaign: { fiscalYear: 2025, from: "2026-04-08", to: "2026-06-30" } });
    expect(rule?.sources[0]?.url).toContain("agenciatributaria.gob.es");
  });

  it("has a Spanish text for every assumption", () => {
    const rule = annualReturnRegistry.applicable(annualReturnSubject, "2026-12-03");
    for (const line of rule?.assumptions ?? []) {
      expect(translateLine(line, "es"), line).not.toBe(line);
    }
  });
});
