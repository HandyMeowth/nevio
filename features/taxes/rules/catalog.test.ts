import { describe, expect, it } from "vitest";
import { ruleCatalog, ruleChecks } from "@/features/taxes/rules/catalog";
import { rulesText } from "@/lib/i18n/rules";

describe("ruleCatalog", () => {
  const rules = ruleCatalog();

  it("lists each rule once, with an official source and a check date", () => {
    expect(rules.length).toBeGreaterThan(8);
    expect(new Set(rules.map((rule) => rule.id)).size).toBe(rules.length);
    for (const rule of rules) {
      expect(rule.sources.length).toBeGreaterThan(0);
      expect(rule.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const source of rule.sources) {
        expect(source.url.startsWith("https://")).toBe(true);
      }
    }
  });

  it("lists the community half of the Renta: fifteen scales and the allowances", () => {
    expect(rules.filter((rule) => rule.subject === "irpf.scale.community").length).toBe(15);
    expect(rules.filter((rule) => rule.subject === "irpf.allowance").length).toBeGreaterThan(1);
  });

  it("has a name in both languages for every subject", () => {
    for (const rule of rules) {
      expect(rulesText.en.subjects[rule.subject], rule.subject).toBeTruthy();
      expect(rulesText.es.subjects[rule.subject], rule.subject).toBeTruthy();
    }
  });

  it("groups the checks by day, newest first", () => {
    const checks = ruleChecks(rules);
    expect(checks.reduce((sum, check) => sum + check.ruleIds.length, 0)).toBe(rules.length);
    expect([...checks].sort((a, b) => b.date.localeCompare(a.date))).toEqual(checks);
  });
});
