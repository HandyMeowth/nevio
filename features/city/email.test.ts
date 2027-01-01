import { describe, expect, it } from "vitest";
import { cityIssueEmail } from "@/features/city/email";
import { parseCityIssue } from "@/features/city/issue";
import { barcelonaExampleIssue } from "@/features/city/issues/barcelona/2027-01-07";
import { cityIssueCanSend } from "@/features/city/send";
import { siteUrl } from "@/lib/site";

describe("city issue email", () => {
  it("renders the example issue in the city letter order", () => {
    const email = cityIssueEmail(barcelonaExampleIssue);
    expect(email.subject).toBe(barcelonaExampleIssue.subject);
    expect(email.html).toContain("Benoit");
    expect(email.html).toContain("This week");
    expect(email.html).toContain("Plan Ahead");
    expect(email.html).toContain(barcelonaExampleIssue.admin.title);
    expect(email.html).toContain(siteUrl);
    expect(email.html).toContain("Also this week");
    expect(email.html).toContain(`${siteUrl}/newsletter/barcelona/${barcelonaExampleIssue.issueDay}`);
    expect(email.html).toContain(`${siteUrl}/newsletter/barcelona?utm_source=forward`);
    expect(email.html).toContain("Know someone in Barcelona? Forward this issue or share");
    expect(email.html).toContain("Was it forwarded to you? Subscribe:");
    expect(email.html).toContain(`Running an event in Barcelona? Submit it: ${siteUrl}/newsletter/barcelona/submit`);
    expect(email.html).toContain("Add to calendar");
    expect(email.html).toContain("calendar.google.com/calendar/render");
    expect(email.html).toContain("#16A34A");
    expect(email.html).not.toMatch(/[\u2013\u2014]/);
    expect(email.text).toContain("Benoit");
    expect(email.text).toContain("Plan Ahead");
    expect(email.text).toContain(`Know someone in Barcelona? Forward this issue or share ${siteUrl}/newsletter/barcelona/${barcelonaExampleIssue.issueDay}`);
    expect(email.text).toContain(`Was it forwarded to you? Subscribe: ${siteUrl}/newsletter/barcelona?utm_source=forward`);
    expect(email.text).toContain(`Running an event in Barcelona? Submit it: ${siteUrl}/newsletter/barcelona/submit`);
    expect(email.text).not.toMatch(/[\u2013\u2014]/);
    const openingAt = email.html.indexOf("Benoit");
    const featuredAt = email.html.indexOf("This week");
    const planAt = email.html.indexOf("Plan Ahead");
    const adminAt = email.html.indexOf(barcelonaExampleIssue.admin.title);
    const alsoAt = email.html.indexOf("Also this week");
    const forwardAt = email.html.indexOf("Forward this issue");
    const submitAt = email.html.indexOf("Running an event in Barcelona? Submit it:");
    const unsubscribeAt = email.html.indexOf("Unsubscribe");
    expect(openingAt).toBeGreaterThan(-1);
    expect(featuredAt).toBeGreaterThan(openingAt);
    expect(planAt).toBeGreaterThan(featuredAt);
    expect(adminAt).toBeGreaterThan(planAt);
    expect(alsoAt).toBeGreaterThan(adminAt);
    expect(forwardAt).toBeGreaterThan(alsoAt);
    expect(submitAt).toBeGreaterThan(forwardAt);
    expect(unsubscribeAt).toBeGreaterThan(submitAt);
  });

  it("refuses an invalid issue", () => {
    expect(parseCityIssue({ ...barcelonaExampleIssue, featured: barcelonaExampleIssue.featured.slice(0, 2) })).toBeNull();
    expect(
      parseCityIssue({
        ...barcelonaExampleIssue,
        also: [{ category: "Too many", items: Array.from({ length: 16 }, (_, index) => ({ label: `Line ${index + 1}`, note: "Placeholder", url: "https://nevio.stackedge.ai/newsletter" })) }],
      }),
    ).toBeNull();
    expect(parseCityIssue({ ...barcelonaExampleIssue, subject: "NEVIO Barcelona \u2014 example" })).toBeNull();
    expect(() => cityIssueEmail({ ...barcelonaExampleIssue, featured: barcelonaExampleIssue.featured.slice(0, 2) })).toThrow(/Invalid city issue/);
  });
});

describe("city issue send guard", () => {
  it("does not send an unapproved issue", () => {
    expect(cityIssueCanSend(null)).toBe(false);
    expect(cityIssueCanSend({ approvedAt: null, sentAt: null })).toBe(false);
  });

  it("does not send an issue that already went out", () => {
    expect(cityIssueCanSend({ approvedAt: "2027-01-06T10:00:00.000Z", sentAt: "2027-01-07T06:00:00.000Z" })).toBe(false);
    expect(cityIssueCanSend({ approvedAt: "2027-01-06T10:00:00.000Z", sentAt: null })).toBe(true);
  });
});
