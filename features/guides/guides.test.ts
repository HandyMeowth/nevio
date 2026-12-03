import { describe, expect, it } from "vitest";
import { guides } from "@/features/guides/guides";
import { indexedPaths } from "@/lib/site";

describe("guides", () => {
  const all = guides("es");

  it("has a unique slug, an official source and a check date for each guide", () => {
    expect(new Set(all.map((guide) => guide.slug)).size).toBe(all.length);
    for (const guide of all) {
      expect(guide.sources.length, guide.slug).toBeGreaterThan(0);
      for (const source of guide.sources) {
        expect(source.url.startsWith("https://"), guide.slug).toBe(true);
      }
      expect(guide.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(guide.limits.length, guide.slug).toBeGreaterThan(0);
    }
  });

  it("lists every guide, and no other, in the pages open to search engines", () => {
    const listed = indexedPaths.filter((path) => path.startsWith("/guias/")).map((path) => path.slice("/guias/".length));
    expect([...listed].sort()).toEqual(all.map((guide) => guide.slug).sort());
  });

  it("reads its figures from the rules", () => {
    const text = JSON.stringify(all);
    expect(text).toContain("17.323,68");
    expect(text).toContain("80,00");
    expect(text).toContain("D-100");
  });

  it("uses no long dash", () => {
    expect(JSON.stringify(all)).not.toMatch(/[–—]/);
  });
});
