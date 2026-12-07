import { describe, expect, it } from "vitest";
import { articleCategories, articles } from "@/features/guides/articles";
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

  it("lists every guide and article, and no other, in the pages open to search engines", () => {
    const listed = indexedPaths.filter((path) => path.startsWith("/guias/")).map((path) => path.slice("/guias/".length));
    expect([...listed].sort()).toEqual([...all, ...articles].map((item) => item.slug).sort());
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

describe("articles", () => {
  it("has a unique slug, a known category, official sources and a check date for each article", () => {
    const slugs = [...guides("es"), ...articles].map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const article of articles) {
      expect(article.language).toBe("en");
      expect(articleCategories).toContain(article.category);
      expect(article.sources.length, article.slug).toBeGreaterThan(0);
      for (const source of article.sources) {
        expect(source.url.startsWith("https://"), article.slug).toBe(true);
        expect(source.consultedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      expect(article.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.limits.length, article.slug).toBeGreaterThan(0);
      expect(article.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("uses no long dash", () => {
    expect(JSON.stringify(articles)).not.toMatch(/[–—]/);
  });
});

describe("import guide", () => {
  it("stays unpublished until the Sede import has been tested", async () => {
    const { importGuide, importGuidePublished, guidePathExists } = await import("@/features/guides/guides");
    expect(importGuide("es").sections.length).toBe(4);
    expect(importGuide("en").slug).toBe(importGuide("es").slug);
    expect(guidePathExists("/guias/presentar-modelo-303-con-fichero", [])).toBe(importGuidePublished);
    expect(guidePathExists("/precios", [])).toBe(true);
  });
});
