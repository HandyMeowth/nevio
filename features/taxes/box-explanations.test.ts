import { describe, expect, it } from "vitest";
import { explainBox, explainedBoxes } from "@/features/taxes/box-explanations";
import { modelo303BoxOrder } from "@/features/taxes/modelo303";

describe("explainBox", () => {
  it("explains every box of the form, in both languages", () => {
    for (const locale of ["es", "en"] as const) {
      const explained = explainedBoxes(locale);
      expect(explained).toHaveLength(modelo303BoxOrder.length);
      for (const { box, explanation } of explained) {
        expect(explanation.from.length, `${locale} ${box}`).toBeGreaterThan(15);
        expect(explanation.ruleId, `${locale} ${box}`).toContain("es.");
      }
    }
  });

  it("names the rate of each pair of boxes, from the rule", () => {
    expect(explainBox("07", "es").from).toContain("21 %");
    expect(explainBox("09", "en").from).toBe("21% of box 07, rounded to the cent.");
    expect(explainBox("01", "en").from).toContain("4%");
    expect(explainBox("06", "es").from).toContain("casilla 04");
  });

  it("says what the result box is made of", () => {
    expect(explainBox("71", "es").from).toContain("casilla 69");
    expect(explainBox("46", "en").from).toBe("Box 27 minus box 45.");
  });
});
