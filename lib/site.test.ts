import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { indexedPaths, siteUrl } from "@/lib/site";

describe("what search engines may see", () => {
  it("lists only the landing and the calculators", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([siteUrl, ...indexedPaths.slice(1).map((path) => `${siteUrl}${path}`)]);
    for (const path of indexedPaths) {
      expect(path === "/" || path.startsWith("/calculadoras")).toBe(true);
    }
  });

  it("closes the server routes to crawlers and names the sitemap", () => {
    const rules = robots().rules;
    const rule = Array.isArray(rules) ? rules[0] : rules;
    expect(rule?.disallow).toEqual(["/api/", "/auth/"]);
    expect(robots().sitemap).toBe(`${siteUrl}/sitemap.xml`);
  });
});
