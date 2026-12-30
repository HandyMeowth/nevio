import { describe, expect, it } from "vitest";
import { arrivalSource, cleanPath, cleanSource, countablePath, looksAutomated } from "@/features/traffic/visits";

describe("arrivalSource", () => {
  const host = "nevio.stackedge.ai";
  it("prefers the campaign named in the link", () => {
    expect(arrivalSource({ utmSource: "Equinox", referrer: "https://www.google.com/", host })).toEqual({ source: "equinox", landing: true });
  });
  it("falls back to the site that linked here", () => {
    expect(arrivalSource({ utmSource: null, referrer: "https://www.google.com/search", host })).toEqual({ source: "google.com", landing: true });
  });
  it("calls an arrival with no referrer direct", () => {
    expect(arrivalSource({ utmSource: null, referrer: "", host })).toEqual({ source: "direct", landing: true });
  });
  it("does not count a reload from our own pages as an arrival", () => {
    expect(arrivalSource({ utmSource: null, referrer: "https://nevio.stackedge.ai/fr", host })).toEqual({ source: "interne", landing: false });
  });
  it("ignores a campaign name that is not a plain label", () => {
    expect(arrivalSource({ utmSource: "<script>", referrer: "", host })).toEqual({ source: "direct", landing: true });
  });
});

describe("cleanPath and countablePath", () => {
  it("drops the query, so nothing typed in a link is stored", () => {
    expect(cleanPath("/fr?utm_source=equinox&email=a@b.c")).toBe("/fr");
    expect(cleanPath("/demo/en/")).toBe("/demo/en");
  });
  it("refuses what is not a page path", () => {
    expect(cleanPath("https://example.com/")).toBeNull();
    expect(cleanPath("//example.com")).toBeNull();
    expect(cleanPath(12)).toBeNull();
  });
  it("counts public pages only", () => {
    expect(countablePath("/")).toBe(true);
    expect(countablePath("/fr")).toBe(true);
    expect(countablePath("/sign-up")).toBe(true);
    expect(countablePath("/overview")).toBe(false);
    expect(countablePath("/invoices/123")).toBe(false);
    expect(countablePath("/api/visit")).toBe(false);
  });
});

describe("cleanSource and looksAutomated", () => {
  it("keeps short plain labels", () => {
    expect(cleanSource(" LePetitJournal ")).toBe("lepetitjournal");
    expect(cleanSource("a".repeat(65))).toBeNull();
    expect(cleanSource(null)).toBeNull();
  });
  it("spots programs that say they are robots", () => {
    expect(looksAutomated("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(looksAutomated(null)).toBe(true);
    expect(looksAutomated("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")).toBe(false);
  });
});
