import { describe, expect, it } from "vitest";
import { articles } from "@/features/guides/articles";
import { digestEmail, digestHtml, firstTuesdayOfMonth, livingTipForIssue, mergeDeadlineLines, moneyTipSlugs, monthlyDigest, nextConfirmationDeadlines, previousIssueDay, previousMonth, readSpainNews, regionContactProperties, regionalIssueCredit, spainNewsUrl, unsubscribeMarker, weeklyDigest, weeklyDigestSends } from "@/features/news/digest";
import { addCalendarDays } from "@/features/taxes/rules/dates";
import { regionalCreditsOn } from "@/features/taxes/rules/es/regional-credits";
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
  it("looks back to the day after the previous first Tuesday, and the next 75 days of deadlines", () => {
    expect(firstTuesdayOfMonth(2026, 11)).toBe("2026-11-03");
    expect(previousIssueDay("2026-12-01")).toBe("2026-11-03");
    const digest = weeklyDigest("2026-12-01");
    expect(digest.since).toBe("2026-11-04");
    expect(digest.issueDay).toBe("2026-12-01");
    expect(digest.changes.length).toBeGreaterThan(0);
    expect(digest.changes.every((change) => change.date >= digest.since && change.date <= digest.issueDay)).toBe(true);
    expect(digest.deadlines.some((item) => item.quarter === 4 && item.fiscalYear === 2026)).toBe(true);
    expect(digest.deadlines.every((item) => item.dueOn <= "2027-02-14")).toBe(true);
  });

  it("includes the guides checked since the previous issue", () => {
    const digest = weeklyDigest("2027-01-05");
    expect(digest.since).toBe("2026-12-02");
    expect(digest.guides.some((guide) => guide.url.endsWith("/guias/verifactu-delayed-to-october-2028"))).toBe(true);
    expect(digest.guides.every((guide) => guide.url.startsWith(`${siteUrl}/guias/`))).toBe(true);
  });

  it("writes an issue in both languages, with one NEVIO line and the unsubscribe marker", () => {
    const digest = weeklyDigest("2026-12-01");
    const es = digestEmail(digest, "es");
    expect(es.subject).toBe("NEVIO · Novedades de diciembre de 2026");
    expect(es.text).not.toContain("Qué hizo NEVIO");
    expect(es.text).toContain(`NEVIO · ${siteUrl}`);
    expect(es.text).toContain(unsubscribeMarker);
    expect(es.text).toContain("NEVIO Barcelona y NEVIO Madrid, cada jueves, en inglés, para expatriados");
    expect(es.text).toContain(`${siteUrl}/newsletter`);
    expect(es.text).not.toContain("—");
    expect(es.text).not.toContain("Esta carta pasa a ser mensual");
    const en = digestEmail(digest, "en");
    expect(en.subject).toBe("NEVIO · What changed in December 2026");
    expect(en.text).not.toContain("What NEVIO did");
    expect(en.text).toContain("NEVIO Barcelona and NEVIO Madrid, every Thursday, in English, for expats");
    const html = digestHtml(digest, "es");
    expect(html).not.toContain("Qué hizo NEVIO");
    expect(html).toContain("Newsletter mensual");
    expect(html).toContain(`>${siteUrl}</a>`);
    expect(html).toContain(`${siteUrl}/newsletter`);
  });

  it("says so when nothing changed", () => {
    expect(digestEmail(weeklyDigest("2026-06-02"), "es").text).toContain("Este mes no cambió ninguna");
  });

  it("opens the 5 January 2027 issue with the monthly switch, and no other issue", () => {
    const january = digestEmail(weeklyDigest("2027-01-05"), "es");
    expect(january.text).toContain("Esta carta pasa a ser mensual, el primer martes del mes.");
    expect(digestHtml(weeklyDigest("2027-01-05"), "en")).toContain("This letter becomes monthly, on the first Tuesday of the month.");
    expect(digestEmail(weeklyDigest("2027-02-02"), "en").text).not.toContain("This letter becomes monthly");
  });

  it("sends a week with no change and no deadline inside 21 days, because the money tip is there", () => {
    const quiet = weeklyDigest("2026-06-02");
    expect(quiet.changes).toEqual([]);
    expect(quiet.guides).toEqual([]);
    expect(quiet.deadlines.length).toBeGreaterThan(0);
    expect(quiet.deadlines.every((item) => item.dueOn > "2026-06-23")).toBe(true);
    expect(weeklyDigestSends(quiet)).toBe(true);
    const es = digestEmail(quiet, "es");
    const en = digestEmail(quiet, "en");
    expect(es.text.indexOf("Próximos plazos:")).toBeLessThan(es.text.indexOf("Dinero que quizá no reclamas"));
    expect(es.text).toContain(quiet.moneyTip.title);
    expect(es.text).toContain(quiet.moneyTip.description);
    expect(es.text).toContain(quiet.moneyTip.url);
    expect(en.text).toContain("Money you may be missing");
    const html = digestHtml(quiet, "en");
    expect(html.indexOf("Next deadlines")).toBeLessThan(html.indexOf("Money you may be missing"));
    expect(html).toContain(`href="${quiet.moneyTip.url}"`);
    expect(html.indexOf(quiet.moneyTip.title)).toBeLessThan(html.indexOf(quiet.moneyTip.description));
    expect(digestHtml(quiet, "es")).toContain("Dinero que quizá no reclamas");
  });

  it("rotates the money tip one guide per week and returns to the first after six", () => {
    const start = "2026-01-06";
    const slugOf = (url: string) => url.slice(url.lastIndexOf("/") + 1);
    const firstTip = weeklyDigest(start).moneyTip;
    const nextTip = weeklyDigest(addCalendarDays(start, 7)).moneyTip;
    const wrappedTip = weeklyDigest(addCalendarDays(start, 7 * moneyTipSlugs.length)).moneyTip;
    const first = slugOf(firstTip.url);
    const next = slugOf(nextTip.url);
    const index = moneyTipSlugs.indexOf(first as (typeof moneyTipSlugs)[number]);
    const article = articles.find((item) => item.slug === first);
    expect(index).toBeGreaterThanOrEqual(0);
    expect(next).toBe(moneyTipSlugs[(index + 1) % moneyTipSlugs.length]);
    expect(next).not.toBe(first);
    expect(slugOf(wrappedTip.url)).toBe(first);
    expect(wrappedTip).toEqual(firstTip);
    expect(firstTip.title).toBe(article?.title);
    expect(firstTip.description).toBe(article?.description);
    expect(firstTip.url).toBe(`${siteUrl}/guias/${first}`);
  });

  it("shows two Magnet headlines as links after the rule changes", async () => {
    const news = await readSpainNews(async (url) => {
      expect(url).toBe(spainNewsUrl);
      return Response.json({
        items: [
          { title: "Cuota de autónomos 2026", url: "https://magnet.example/a", source: "Cinco Días", topic: "social-security", publishedAt: "2026-12-14T08:00:00Z" },
          { title: "Plazo del modelo 303", url: "https://magnet.example/b", source: "AEAT", topic: "vat", publishedAt: "2026-12-15T08:00:00Z" },
        ],
      });
    });
    const digest = weeklyDigest("2026-12-01", news);
    const change = digest.changes[0]?.title.en ?? "";
    const en = digestEmail(digest, "en");
    expect(en.text.indexOf(change)).toBeLessThan(en.text.indexOf("This month in Spain"));
    expect(en.text).toContain("Cuota de autónomos 2026: https://magnet.example/a · Cinco Días");
    expect(en.text).toContain("Plazo del modelo 303: https://magnet.example/b · AEAT");
    expect(en.text).not.toContain("social-security");
    expect(en.text).not.toContain("2026-12-14");
    const html = digestHtml(digest, "en");
    expect(html.indexOf(change)).toBeLessThan(html.indexOf("This month in Spain"));
    expect(html).toContain('href="https://magnet.example/a"');
    expect(html).toContain('href="https://magnet.example/b"');
    expect(html).toContain("Cuota de autónomos 2026");
    expect(html).toContain("· Cinco Días");
    expect(digestEmail(digest, "es").text).toContain("Este mes en España");
    expect(digestHtml(digest, "es")).toContain("Este mes en España");
  });

  it("leaves the Spain block out when Magnet has no items", async () => {
    const news = await readSpainNews(async () => Response.json({ items: [] }));
    expect(news).toEqual([]);
    const digest = weeklyDigest("2026-12-01", news);
    expect(digestEmail(digest, "en").text).not.toContain("This month in Spain");
    expect(digestHtml(digest, "es")).not.toContain("Este mes en España");
    expect(digestEmail(weeklyDigest("2026-12-01"), "en").text).not.toContain("This month in Spain");
  });

  it("still sends when the Magnet feed fails", async () => {
    const thrown = await readSpainNews(async () => {
      throw new Error("timeout");
    });
    const down = await readSpainNews(async () => new Response("nope", { status: 503 }));
    const broken = await readSpainNews(async () => Response.json({ nope: true }));
    expect(thrown).toEqual([]);
    expect(down).toEqual([]);
    expect(broken).toEqual([]);
    const digest = weeklyDigest("2026-06-02", thrown);
    expect(digest.changes).toEqual([]);
    expect(weeklyDigestSends(digest)).toBe(true);
    expect(digestEmail(digest, "en").text).not.toContain("This month in Spain");
    expect(digestHtml(digest, "es")).not.toContain("Este mes en España");
  });

  it("lists money tip slugs that are published guides", () => {
    expect(moneyTipSlugs).toHaveLength(6);
    for (const slug of moneyTipSlugs) {
      expect(articles.some((article) => article.slug === slug)).toBe(true);
    }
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

  it("rotates the community credit with the week number and wraps after the list", () => {
    const start = "2026-01-06";
    const credits = regionalCreditsOn("CT", start)?.value.credits ?? [];
    const first = regionalIssueCredit("CT", start);
    const next = regionalIssueCredit("CT", addCalendarDays(start, 7));
    const wrapped = regionalIssueCredit("CT", addCalendarDays(start, 7 * credits.length));
    expect(credits.length).toBeGreaterThan(1);
    expect(first?.id).toBe(credits[(2 - 1) % credits.length]?.id);
    expect(next?.id).toBe(credits[first ? (credits.findIndex((credit) => credit.id === first.id) + 1) % credits.length : 0]?.id);
    expect(wrapped?.id).toBe(first?.id);
    expect(next?.id).not.toBe(first?.id);
  });

  it("adds the community credit and its source only when a region is set", () => {
    const digest = weeklyDigest("2026-01-06");
    const credit = regionalIssueCredit("CT", digest.issueDay);
    expect(credit).not.toBeNull();
    const es = digestEmail(digest, "es", "CT");
    expect(es.text).toContain("En tu comunidad");
    expect(es.text).toContain(credit?.title.es);
    expect(es.text).toContain(credit?.who.es);
    expect(es.text).toContain(credit?.sourceUrl);
    const html = digestHtml(digest, "en");
    expect(html).toContain("{{{contact.region_title}}}");
    expect(html).toContain("{{{contact.region_text}}}");
    expect(html).toContain("{{{contact.region_url}}}");
    expect(html).not.toContain(credit?.title.en);
    const cleared = html.replaceAll("{{{contact.region_title}}}", "").replaceAll("{{{contact.region_text}}}", "").replaceAll("{{{contact.region_url}}}", "");
    const block = /<!-- regional -->([\s\S]*?)<!-- \/regional -->/.exec(cleared)?.[1] ?? "";
    expect(block.replace(/<[^>]*>/g, "").trim()).toBe("");
    expect(digestEmail(digest, "es").text).not.toContain("En tu comunidad");
    expect(digestEmail(digest, "es", null).text).not.toContain("En tu comunidad");
    expect(digestEmail(weeklyDigest("2027-01-05"), "es", "CT").text).not.toContain("En tu comunidad");
  });

  it("fills the contact properties with the week's credit, and leaves them empty without a region", () => {
    const day = "2026-01-06";
    const credit = regionalIssueCredit("CT", day);
    expect(credit).not.toBeNull();
    const es = regionContactProperties("CT", "es", day);
    expect(es.region_title).toContain("En tu comunidad");
    expect(es.region_title).toContain(credit?.title.es);
    expect(es.region_text).toContain(credit?.who.es);
    expect(es.region_url).toContain(credit?.sourceUrl);
    expect(es.region_url).toContain("Fuente");
    const en = regionContactProperties("CT", "en", day);
    expect(en.region_title).toContain("In your community");
    expect(en.region_title).toContain(credit?.title.en);
    expect(en.region_text).toContain(credit?.who.en);
    expect(en.region_url).toContain("Source");
    expect(regionContactProperties(null, "es", day)).toEqual({ region_title: "", region_text: "", region_url: "" });
    expect(regionContactProperties("CT", "es", "2027-01-05")).toEqual({ region_title: "", region_text: "", region_url: "" });
  });
});

describe("confirmation deadlines", () => {
  it("merges modelo 130 and 303 on one line when the dates match", () => {
    const lines = mergeDeadlineLines([
      { model: "130", period: { fiscalYear: 2026, quarter: 4 }, opensOn: "2027-01-01", dueOn: "2027-02-01" },
      { model: "303", period: { fiscalYear: 2026, quarter: 4 }, opensOn: "2027-01-01", dueOn: "2027-02-01" },
      { model: "130", period: { fiscalYear: 2027, quarter: 1 }, opensOn: "2027-04-01", dueOn: "2027-04-20" },
    ]);
    expect(lines.map((line) => line.models)).toEqual(["130 y 303", "130"]);
  });

  it("keeps only the next two dates, already merged", () => {
    const lines = nextConfirmationDeadlines("2026-12-16");
    expect(lines).toHaveLength(2);
    expect(lines[0]?.models).toBe("130 y 303");
    expect(lines[1]?.models).toBe("130 y 303");
    expect(lines[0]?.dueOn < lines[1]?.dueOn).toBe(true);
  });

  it("adds one Living in Spain article per issue, moving to the next one each week", () => {
    const first = livingTipForIssue("2026-12-22");
    const second = livingTipForIssue("2026-12-29");
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(first?.url).not.toBe(second?.url);
    expect(first?.url).toMatch(/\/guias\//);
    const digest = weeklyDigest("2026-12-22");
    const text = digestEmail(digest, "en").text;
    expect(text).toContain("Living in Spain");
    expect(text).toContain(first!.title);
    expect(digestHtml(digest, "es")).toContain("Vivir en España");
  });
});

describe("an issue that travels", () => {
  it("carries the page to share and the sign-up for a forwarded reader, in the text and in the HTML", () => {
    const digest = weeklyDigest("2026-12-29");
    for (const locale of ["es", "en"] as const) {
      const { text } = digestEmail(digest, locale);
      expect(text).toContain("https://nevio.stackedge.ai/newsletter/2026-12-29");
      expect(text).toContain("https://nevio.stackedge.ai/newsletter?utm_source=forward");
      expect(text).not.toMatch(/[\u2014\u2013]/);
      const html = digestHtml(digest, locale);
      expect(html).toContain('href="https://nevio.stackedge.ai/newsletter/2026-12-29"');
      expect(html).toContain('href="https://nevio.stackedge.ai/newsletter?utm_source=forward"');
    }
  });
});
