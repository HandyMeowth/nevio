import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { brandAssets, mascotAssets } from "@/lib/brand/assets";
import { nevioMarkPath } from "@/lib/brand/mark";
import { brandPalette, brandRadii, brandShadows } from "@/lib/brand/tokens";

const root = new URL("../../", import.meta.url);

function read(relativePath: string) {
  return readFileSync(new URL(relativePath, root), "utf8");
}

describe("brand tokens", () => {
  it("keeps every palette literal in the global stylesheet", () => {
    const css = read("app/globals.css").toLowerCase();
    for (const hex of Object.values(brandPalette)) {
      expect(css).toContain(hex.toLowerCase());
    }
    expect(css).toContain(brandRadii.card);
    expect(css).toContain(brandRadii.control);
    expect(css).toContain(brandRadii.pill);
    expect(css).toContain(brandShadows.card);
    expect(css).toContain(brandShadows.popover);
  });
});

describe("brand mark files", () => {
  const vectorFiles = [
    "public/brand/logo/nevio-symbol.svg",
    "public/brand/logo/nevio-logo-primary.svg",
    "public/brand/logo/nevio-logo-dark.svg",
    "public/brand/logo/nevio-logo-light.svg",
    "public/brand/favicon/favicon.svg",
    "app/icon.svg",
    "scripts/rasterize-brand-icons.mjs",
  ];

  it("shares one vector path and does not embed a bitmap", () => {
    for (const file of vectorFiles) {
      const source = read(file);
      expect(source).toContain(nevioMarkPath);
      expect(source.toLowerCase()).not.toContain("<image");
      expect(source).not.toContain("base64");
    }
  });
});

describe("brand asset slots", () => {
  it("has the confident beaver, cut from the approved render, and invents no other pose", () => {
    expect(mascotAssets.length).toBe(7);
    for (const asset of mascotAssets) {
      const confident = asset.file.endsWith("nevio-beaver-confident.png");
      expect(asset.readiness).toBe(confident ? "interim" : "missing");
      expect(existsSync(new URL(asset.file, root))).toBe(confident);
    }
  });

  it("keeps produced files on disk and missing files off disk", () => {
    for (const asset of brandAssets) {
      const present = existsSync(new URL(asset.file, root));
      expect(present).toBe(asset.readiness !== "missing");
    }
  });
});
