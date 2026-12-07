import { describe, expect, it } from "vitest";
import { comparisons } from "@/features/marketing/comparisons";
import { indexedPaths } from "@/lib/site";

describe("comparison pages", () => {
  it("are listed for search engines, sourced, and free of long dashes", () => {
    for (const comparison of comparisons) {
      expect(indexedPaths).toContain(`/nevio-o-${comparison.slug}`);
      expect(comparison.sources.length).toBeGreaterThan(0);
      const text = JSON.stringify([comparison.intro, comparison.rows.es("9,90 €"), comparison.rows.en("9.90 EUR")]);
      expect(text).not.toMatch(/—/);
      expect(comparison.rows.es("x").length).toBe(comparison.rows.en("x").length);
    }
  });
});
