import { describe, expect, it } from "vitest";
import { digestEmail, digestHtml, monthlyDigest, previousMonth, unsubscribeMarker, weeklyDigest, weeklyDigestSends } from "@/features/news/digest";
import { siteUrl } from "@/lib/site";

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
});

describe("weekly digest", () => {
  it("looks back on the seven days ending on the issue day, and the next 75 days of deadlines", () => {
    const digest = weeklyDigest("2026-12-01");
    expect(digest.since).toBe("2026-11-25");
    expect(digest.issueDay).toBe("2026-12-01");
    expect(digest.changes.length).toBeGreaterThan(0);
    expect(digest.changes.every((change) => change.date >= digest.since && change.date <= digest.issueDay)).toBe(true);
    expect(digest.guides).toEqual([]);
    expect(digest.deadlines.some((item) => item.quarter === 4 && item.fiscalYear === 2026)).toBe(true);
    expect(digest.deadlines.every((item) => item.dueOn <= "2027-02-14")).toBe(true);
  });

  it("includes the guides checked in those seven days", () => {
    const digest = weeklyDigest("2026-12-08");
    expect(digest.changes).toEqual([]);
    expect(digest.guides.some((guide) => guide.url.endsWith("/guias/verifactu-delayed-to-october-2028"))).toBe(true);
    expect(digest.guides.every((guide) => guide.url.startsWith(`${siteUrl}/guias/`))).toBe(true);
  });

  it("writes an issue in both languages, with one NEVIO line and the unsubscribe marker", () => {
    const digest = weeklyDigest("2026-12-01");
    const es = digestEmail(digest, "es");
    expect(es.subject).toBe("NEVIO · Novedades de la semana del 1 dic 2026");
    expect(es.text).not.toContain("Qué hizo NEVIO");
    expect(es.text).toContain(`NEVIO · ${siteUrl}`);
    expect(es.text).toContain(unsubscribeMarker);
    expect(es.text).not.toContain("—");
    const en = digestEmail(digest, "en");
    expect(en.subject).toBe("NEVIO · What changed in the week of 1 Dec 2026");
    expect(en.text).not.toContain("What NEVIO did");
    const html = digestHtml(digest, "es");
    expect(html).not.toContain("Qué hizo NEVIO");
    expect(html).toContain("Newsletter semanal");
    expect(html).toContain(`>${siteUrl}</a>`);
  });

  it("says so when nothing changed", () => {
    expect(digestEmail(weeklyDigest("2026-06-02"), "es").text).toContain("Esta semana no cambió ninguna");
  });

  it("stays quiet without a change, a guide, or a deadline inside 21 days", () => {
    const quiet = weeklyDigest("2026-06-02");
    expect(quiet.changes).toEqual([]);
    expect(quiet.guides).toEqual([]);
    expect(quiet.deadlines.length).toBeGreaterThan(0);
    expect(quiet.deadlines.every((item) => item.dueOn > "2026-06-23")).toBe(true);
    expect(weeklyDigestSends(quiet)).toBe(false);
  });

  it("sends when a deadline closes within 21 days, and when the week has a change", () => {
    const near = weeklyDigest("2026-04-07");
    expect(near.changes).toEqual([]);
    expect(near.guides).toEqual([]);
    expect(near.deadlines.some((item) => item.dueOn <= "2026-04-28")).toBe(true);
    expect(weeklyDigestSends(near)).toBe(true);
    expect(weeklyDigestSends(weeklyDigest("2026-12-01"))).toBe(true);
    expect(weeklyDigestSends(weeklyDigest("2026-12-08"))).toBe(true);
  });
});
