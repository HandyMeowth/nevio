import { describe, expect, it } from "vitest";
import { demoHref, demoModules, isDemoModule, moduleOfSlug } from "@/features/demo/modules";
import { indexedPaths } from "@/lib/site";
import { productModules } from "@/lib/modules";

describe("demo modules", () => {
  it("covers every module of the product, so the rail is fully clickable in the demo", () => {
    for (const module of productModules) {
      expect(isDemoModule(module.id), module.id).toBe(true);
    }
  });

  it("sends the overview to /demo and every other module to its own page", () => {
    expect(demoHref("overview")).toBe("/demo");
    expect(demoHref("taxes")).toBe("/demo/impuestos");
    expect(demoHref("nothing")).toBeNull();
  });

  it("reads a slug back to its module", () => {
    expect(moduleOfSlug("seguridad-social")).toBe("social-security");
    expect(moduleOfSlug("unknown")).toBeNull();
  });

  it("lists every demo page in the sitemap", () => {
    for (const slug of Object.values(demoModules)) {
      const path = slug === "" ? "/demo" : `/demo/${slug}`;
      expect(indexedPaths, path).toContain(path);
    }
  });
});
