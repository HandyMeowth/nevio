import { describe, expect, it } from "vitest";
import {
  retaReducedContributionRegistry,
  retaReducedContributionSubject,
} from "@/features/taxes/rules/es/reta-reduced-contribution";
import { translateLine } from "@/lib/i18n/assumptions";

describe("reduced contribution for new registrations", () => {
  it("states 80 EUR for 12 months, 24 below the minimum wage, in 2026", () => {
    const rule = retaReducedContributionRegistry.applicable(retaReducedContributionSubject, "2026-06-30");
    expect(rule?.value).toEqual({ monthlyMinor: 8_000, months: 12, monthsWhenBelowMinimumWage: 24 });
    expect(rule?.sources[0]?.url).toContain("seg-social.es");
  });

  it("covers no date outside 2026", () => {
    expect(retaReducedContributionRegistry.applicable(retaReducedContributionSubject, "2027-01-01")).toBeNull();
  });

  it("has a Spanish text for every assumption", () => {
    const rule = retaReducedContributionRegistry.applicable(retaReducedContributionSubject, "2026-06-30");
    for (const line of rule?.assumptions ?? []) {
      expect(translateLine(line, "es"), line).not.toBe(line);
    }
  });
});
