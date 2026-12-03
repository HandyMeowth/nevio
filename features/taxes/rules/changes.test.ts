import { describe, expect, it } from "vitest";
import { ruleChanges } from "@/features/taxes/rules/changes";

describe("ruleChanges", () => {
  const changes = ruleChanges();

  it("has a date, both languages and an official source for every entry", () => {
    expect(changes.length).toBeGreaterThan(0);
    for (const change of changes) {
      expect(change.date, change.title.es).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const locale of ["es", "en"] as const) {
        expect(change.title[locale].length, change.date).toBeGreaterThan(8);
        expect(change.body[locale].length, change.date).toBeGreaterThan(20);
        expect(change.effect[locale].length, change.date).toBeGreaterThan(20);
      }
      expect(change.source.url.startsWith("https://")).toBe(true);
      expect(change.source.consultedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("lists the newest change first", () => {
    const dates = changes.map((change) => change.date);
    expect([...dates].sort((left, right) => right.localeCompare(left))).toEqual(dates);
  });
});
