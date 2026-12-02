import { describe, expect, it } from "vitest";
import { categories, categoryGroups, isAssignableCategory, isCategoryId } from "@/features/finance/categories";
import { categorize, containsLikeFilter, rulePatternFromDescription, systemRules } from "@/features/finance/rules";

const banned = /d[ée]ductible|imposable|deductible|taxable/i;

describe("categories", () => {
  it("keeps a fixed bank-label list", () => {
    expect(categories).toHaveLength(20);
    expect(new Set(categories.map((category) => category.id)).size).toBe(categories.length);
    for (const category of categories) {
      expect(category.id).toMatch(/^[a-z_]{1,40}$/);
      expect(category.label).not.toMatch(banned);
      expect(category.id).not.toMatch(banned);
    }
    expect(categories.filter((category) => category.kind === "uncategorized").map((category) => category.id)).toEqual(["uncategorized"]);
    expect(isCategoryId("rent")).toBe(true);
    expect(isAssignableCategory("rent")).toBe(true);
    expect(isAssignableCategory("uncategorized")).toBe(false);
    expect(categoryGroups().flatMap((group) => group.categories).some((category) => category.id === "uncategorized")).toBe(false);
  });
});

describe("categorize", () => {
  it("lets a user rule beat a longer system rule, and the longest pattern win inside one level", () => {
    expect(categorize("pago nomina enero", 150000, [])).toBe("salary");
    expect(categorize("pago nómina enero", 150000, [])).toBe("salary");
    expect(categorize("pago nomina enero", -150000, [])).toBe("uncategorized");
    expect(categorize("recibo alquiler", -80000, [])).toBe("rent");
    expect(categorize("recibo alquiler", 80000, [])).toBe("uncategorized");
    expect(categorize("seguridad social autonomos", -32000, [])).toBe("social_contribution");
    expect(categorize("tgss cuota", -32000, [])).toBe("social_contribution");
    expect(categorize("devolucion aeat", 4000, [])).toBe("refund");
    expect(categorize("cuota hipoteca", -60000, [])).toBe("loan");
    expect(categorize("ingreso prestamo", 60000, [])).toBe("loan");
    expect(categorize("cafe", -250, [])).toBe("uncategorized");

    expect(categorize("pago nomina enero", -150000, [{ pattern: "nom", category: "other_expense" }])).toBe("other_expense");
    expect(
      categorize("pago alquiler local", -80000, [
        { pattern: "alquiler", category: "other_expense" },
        { pattern: "pago alquiler", category: "rent" },
      ]),
    ).toBe("rent");
    expect(
      categorize("ab12cd", -100, [
        { pattern: "ab12", category: "meals" },
        { pattern: "12cd", category: "transport" },
      ]),
    ).toBe("meals");
    expect(categorize("cafe", -250, [{ pattern: "cafe", category: "not_a_category" }])).toBe("uncategorized");
  });

  it("keeps the built-in rules short and stores a safe pattern", () => {
    expect(systemRules.length).toBeLessThan(40);
    for (const rule of systemRules) {
      expect(rule.pattern.length).toBeGreaterThanOrEqual(4);
      expect(rule.pattern).toBe(rule.pattern.trim().toLowerCase());
      expect(isAssignableCategory(rule.category)).toBe(true);
    }
    expect(rulePatternFromDescription("  Café   Pago  ")).toBe("café pago");
    expect(rulePatternFromDescription("a")).toBeNull();
    expect(rulePatternFromDescription(`  ${"ab".repeat(70)}  `)?.length).toBe(120);
    expect(containsLikeFilter("100%_a\\b")).toBe("%100\\%\\_a\\\\b%");
    expect(containsLikeFilter('say "hi"')).toBe('%say "hi"%');
  });
});
