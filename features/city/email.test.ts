import { describe, expect, it } from "vitest";
import { cityIssueEmail } from "@/features/city/email";
import { parseCityIssue } from "@/features/city/issue";
import { barcelonaExampleIssue } from "@/features/city/issues/barcelona/2027-01-07";
import { cityIssueCanSend } from "@/features/city/send";
import { cityInstagramUrl, instagramUrl, siteUrl } from "@/lib/site";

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
    expect(email.html).toContain("Know someone in Barcelona? Forward this issue or ");
    expect(email.html).toContain(">share it</a>.");
    expect(email.html).toContain("Was it forwarded to you? ");
    expect(email.html).toContain(">Subscribe here</a>.");
    expect(email.html).toContain("Running an event in Barcelona? ");
    expect(email.html).toContain(">Submit it</a>.");
    expect(email.html).toContain(`href="${siteUrl}/newsletter/barcelona/submit"`);
    expect(email.html).toContain("Add to calendar");
    expect(email.html).toContain("calendar.google.com/calendar/render");
    expect(email.html).toContain("Sat 9 Jan · Example hall, Barcelona");
    expect(email.html).toContain("Book by Fri 15 Jan · ");
    expect(email.html).toContain("font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase");
    expect(email.html).toContain(cityInstagramUrl.barcelona);
    expect(email.html).not.toContain(instagramUrl);
    expect(email.html).not.toContain("#16A34A");
    expect(email.html).not.toMatch(/[\u2013\u2014]/);
    expect(email.text).toContain("Benoit");
    expect(email.text).toContain("Plan Ahead");
    expect(email.text).toContain("Sat 9 Jan · Example hall, Barcelona");
    expect(email.text).toContain("Book by Fri 15 Jan · Sat 16 Jan · Example office, Barcelona");
    expect(email.text).toContain(`Know someone in Barcelona? Forward this issue or share ${siteUrl}/newsletter/barcelona/${barcelonaExampleIssue.issueDay}`);
    expect(email.text).toContain(`Was it forwarded to you? Subscribe: ${siteUrl}/newsletter/barcelona?utm_source=forward`);
    expect(email.text).toContain(`Running an event in Barcelona? Submit it: ${siteUrl}/newsletter/barcelona/submit`);
    expect(email.text).not.toMatch(/[\u2013\u2014]/);
    const openingAt = email.html.indexOf(barcelonaExampleIssue.opening[0] ?? "");
    const featuredAt = email.html.indexOf("This week");
    const planAt = email.html.indexOf("Plan Ahead");
    const adminAt = email.html.indexOf(barcelonaExampleIssue.admin.title);
    const alsoAt = email.html.indexOf("Also this week");
    const signatureAt = email.html.indexOf("Benoit");
    const forwardAt = email.html.indexOf("Forward this issue");
    const submitAt = email.html.indexOf("Running an event in Barcelona?");
    const unsubscribeAt = email.html.indexOf("Unsubscribe");
    expect(openingAt).toBeGreaterThan(-1);
    expect(featuredAt).toBeGreaterThan(openingAt);
    expect(planAt).toBeGreaterThan(featuredAt);
    expect(adminAt).toBeGreaterThan(planAt);
    expect(alsoAt).toBeGreaterThan(adminAt);
    expect(signatureAt).toBeGreaterThan(alsoAt);
    expect(forwardAt).toBeGreaterThan(signatureAt);
    expect(submitAt).toBeGreaterThan(forwardAt);
    expect(unsubscribeAt).toBeGreaterThan(submitAt);
    expect(email.text.indexOf("Benoit")).toBeGreaterThan(email.text.indexOf("Example class"));
    expect(email.text.indexOf("Know someone in Barcelona?")).toBeGreaterThan(email.text.indexOf("Benoit"));
  });

  it("renders a cover and a pick image", () => {
    const issue = {
      ...barcelonaExampleIssue,
      cover: { src: "/city/cover.jpg", alt: "Harbour at dusk", credit: "Ajuntament" },
      featured: barcelonaExampleIssue.featured.map((item, index) =>
        index === 0 ? { ...item, image: { src: "https://images.example/pick.jpg", alt: "Gallery wall", credit: "" } } : item,
      ),
    };
    const email = cityIssueEmail(issue);
    expect(email.html).toContain(`${siteUrl}/city/cover.jpg`);
    expect(email.html).toContain('alt="Harbour at dusk"');
    expect(email.html).toContain("Photo: Ajuntament");
    expect(email.html).toContain("https://images.example/pick.jpg");
    expect(email.html).toContain('alt="Gallery wall"');
    expect(email.html).toContain("max-width:560px");
    expect(email.html).toContain("border-radius:12px");
    expect(email.html).toContain("border-radius:12px;margin:0 0 12px");
    expect(email.html).toContain("margin:6px 0 12px");
    expect(email.html.indexOf("This week")).toBeGreaterThan(email.html.indexOf("Harbour at dusk"));
    expect(email.html.indexOf("Gallery wall")).toBeLessThan(email.html.indexOf("Example exhibition card"));
    expect(email.html.indexOf("Benoit")).toBeGreaterThan(email.html.indexOf("Harbour at dusk"));
    expect(email.text).not.toContain("cover.jpg");
    expect(email.text).not.toContain("pick.jpg");
    expect(email.text).not.toContain("Photo:");
    expect(parseCityIssue({ ...issue, cover: { src: "/brand/logo.png", alt: "Nope", credit: "" } })).toBeNull();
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
