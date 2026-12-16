import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { indexedPaths, siteUrl } from "@/lib/site";

describe("what search engines may see", () => {
  it("lists the landing, the calculators and the prices", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([siteUrl, ...indexedPaths.slice(1).map((path) => `${siteUrl}${path}`)]);
    for (const path of indexedPaths) {
      expect(path === "/" || path === "/demo" || path.startsWith("/demo/") || path.startsWith("/calculadoras") || path === "/precios" || path.startsWith("/nevio-o-") || path === "/verifactu" || path === "/reglas" || path === "/novedades" || path === "/newsletter" || path === "/ayuda" || path === "/guias" || path.startsWith("/guias/")).toBe(true);
    }
  });

  it("closes the server routes to crawlers and names the sitemap", () => {
    const rules = robots().rules;
    const rule = Array.isArray(rules) ? rules[0] : rules;
    expect(rule?.disallow).toEqual(["/api/", "/auth/", "/compartido/"]);
    expect(robots().sitemap).toBe(`${siteUrl}/sitemap.xml`);
  });
});
