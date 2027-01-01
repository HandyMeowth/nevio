import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { indexedPaths, siteUrl } from "@/lib/site";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("@/features/news/issues", () => ({ listNewsletterIssues: async () => [{ issueDay: "2026-12-29", news: [] }] }));
vi.mock("@/features/city/store", () => ({ listSentCityIssueRows: async () => [] }));

describe("what search engines may see", () => {
  it("lists the landing, the calculators, the prices and every newsletter issue", async () => {
    expect((await sitemap()).map((entry) => entry.url)).toEqual([
      siteUrl,
      ...indexedPaths.slice(1).map((path) => `${siteUrl}${path}`),
      `${siteUrl}/fr`,
      `${siteUrl}/newsletter/barcelona`,
      `${siteUrl}/newsletter/madrid`,
      `${siteUrl}/newsletter/2026-12-29`,
    ]);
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
