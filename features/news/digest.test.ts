import { describe, expect, it } from "vitest";
import { digestEmail, monthlyDigest, previousMonth, unsubscribeMarker } from "@/features/news/digest";

describe("monthly digest", () => {
  it("looks back on the previous month", () => {
    expect(previousMonth("2027-01-01")).toBe("2026-12");
    expect(previousMonth("2026-12-01")).toBe("2026-11");
  });

  it("holds November's changes and the fourth-quarter window", () => {
    const digest = monthlyDigest("2026-12-01");
    expect(digest.month).toBe("2026-11");
    expect(digest.changes.length).toBeGreaterThan(0);
    expect(digest.changes.every((change) => change.date.startsWith("2026-11"))).toBe(true);
    expect(digest.deadlines.some((item) => item.quarter === 4 && item.fiscalYear === 2026)).toBe(true);
  });

  it("writes an issue in both languages with the unsubscribe marker", () => {
    const digest = monthlyDigest("2026-12-01");
    const es = digestEmail(digest, "es");
    expect(es.subject).toBe("NEVIO · Novedades de noviembre 2026");
    expect(es.text).toContain("Qué hizo NEVIO");
    expect(es.text).toContain(unsubscribeMarker);
    expect(es.text).not.toContain("—");
    const en = digestEmail(digest, "en");
    expect(en.subject).toBe("NEVIO · What changed in November 2026");
  });

  it("says so when nothing changed", () => {
    expect(digestEmail(monthlyDigest("2026-04-01"), "es").text).toContain("no cambió ninguna");
  });
});
