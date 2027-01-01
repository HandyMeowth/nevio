import { googleCalendarUrl } from "@/features/city/calendar";
import { parseCityIssue, type CityAlsoGroup, type CityFeatured, type CityIssue, type CityPlanAhead } from "@/features/city/issue";
import { emailColors, emailFont, emailFrame, escapeEmailHtml } from "@/lib/email/layout";
import { siteUrl } from "@/lib/site";

const c = emailColors;
const font = emailFont;

function cityName(city: CityIssue["city"]): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

function editionName(city: CityIssue["city"]): string {
  return city === "madrid" ? "NEVIO Madrid" : "NEVIO Barcelona";
}

function greenButton(label: string, url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px"><tr>
<td align="center" bgcolor="${c.green}" style="background:${c.green};border-radius:12px">
<a href="${escapeEmailHtml(url)}" style="display:inline-block;padding:12px 20px;font-family:${font};font-size:14px;font-weight:700;line-height:18px;color:#FFFFFF;text-decoration:none;border-radius:12px;background:${c.green}"><span style="color:#FFFFFF;text-decoration:none">${escapeEmailHtml(label)}</span></a>
</td></tr></table>`;
}

function heading(text: string): string {
  return `<p style="margin:28px 0 12px;font-family:${font};font-size:18px;line-height:24px;font-weight:700;color:${c.navy}">${escapeEmailHtml(text)}</p>`;
}

function paragraph(text: string, style = `margin:0 0 12px;font-size:15px;line-height:24px;color:${c.navy}`): string {
  return `<p style="font-family:${font};${style}">${escapeEmailHtml(text)}</p>`;
}

function cardOpen(): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border:1px solid ${c.line};border-radius:14px"><tr><td style="padding:16px 16px 14px">`;
}

function cardClose(): string {
  return `</td></tr></table>`;
}

function featuredHtml(card: CityFeatured): string {
  const calendar = googleCalendarUrl({ title: card.title, when: card.when, where: card.where, details: card.body });
  return `${cardOpen()}
<p style="margin:0 0 6px;font-family:${font};font-size:12px;font-weight:700;color:${c.purple}">${escapeEmailHtml(card.when)} · ${escapeEmailHtml(card.where)}</p>
<p style="margin:0 0 8px;font-family:${font};font-size:17px;line-height:24px;font-weight:700;color:${c.navy}"><a href="${escapeEmailHtml(card.url)}" style="color:${c.navy};text-decoration:none">${escapeEmailHtml(card.title)}</a></p>
${paragraph(card.body, `margin:0 0 8px;font-size:15px;line-height:24px;color:${c.navy}`)}
${calendar ? greenButton("Add to calendar", calendar) : ""}
${cardClose()}`;
}

function planHtml(card: CityPlanAhead): string {
  const calendar = googleCalendarUrl({ title: card.title, when: card.when, where: card.where, details: card.body });
  return `${cardOpen()}
<p style="margin:0 0 6px;font-family:${font};font-size:12px;font-weight:700;color:${c.purple}">Deadline ${escapeEmailHtml(card.deadline)} · ${escapeEmailHtml(card.when)} · ${escapeEmailHtml(card.where)}</p>
<p style="margin:0 0 8px;font-family:${font};font-size:17px;line-height:24px;font-weight:700;color:${c.navy}"><a href="${escapeEmailHtml(card.url)}" style="color:${c.navy};text-decoration:none">${escapeEmailHtml(card.title)}</a></p>
${paragraph(card.body, `margin:0 0 8px;font-size:15px;line-height:24px;color:${c.navy}`)}
${calendar ? greenButton("Add to calendar", calendar) : ""}
${cardClose()}`;
}

function alsoHtml(groups: CityAlsoGroup[]): string {
  return groups
    .map((group) => {
      const items = group.items
        .map(
          (item) =>
            `<p style="margin:0 0 8px;font-family:${font};font-size:15px;line-height:24px;color:${c.navy}"><a href="${escapeEmailHtml(item.url)}" style="color:${c.purple};font-weight:700">${escapeEmailHtml(item.label)}</a> · ${escapeEmailHtml(item.note)}</p>`,
        )
        .join("");
      return `${heading(group.category)}${items}`;
    })
    .join("");
}

function featuredText(card: CityFeatured): string {
  const calendar = googleCalendarUrl({ title: card.title, when: card.when, where: card.where, details: card.body });
  return [`${card.title}`, `${card.when} · ${card.where}`, card.body, card.url, calendar ? `Add to calendar: ${calendar}` : ""].filter(Boolean).join("\n");
}

function planText(card: CityPlanAhead): string {
  const calendar = googleCalendarUrl({ title: card.title, when: card.when, where: card.where, details: card.body });
  return [`${card.title}`, `Deadline ${card.deadline} · ${card.when} · ${card.where}`, card.body, card.url, calendar ? `Add to calendar: ${calendar}` : ""]
    .filter(Boolean)
    .join("\n");
}

/** Renders one validated city issue. Throws when the issue is not valid. */
export function cityIssueEmail(issue: CityIssue): { subject: string; html: string; text: string } {
  const valid = parseCityIssue(issue);
  if (!valid) {
    throw new Error("Invalid city issue.");
  }
  const name = editionName(valid.city);
  const city = cityName(valid.city);
  const share = `${siteUrl}/newsletter/${valid.city}/${valid.issueDay}`;
  const subscribe = `${siteUrl}/newsletter/${valid.city}?utm_source=forward`;
  const submit = `${siteUrl}/newsletter/${valid.city}/submit`;
  const opening = valid.opening.map((line) => paragraph(line)).join("");
  const featured = valid.featured.map(featuredHtml).join("");
  const plan = valid.planAhead.length > 0 ? `${heading("Plan Ahead")}${valid.planAhead.map(planHtml).join("")}` : "";
  const admin = `${heading(valid.admin.title)}${cardOpen()}${paragraph(valid.admin.body, `margin:0 0 8px;font-size:15px;line-height:24px;color:${c.navy}`)}<p style="margin:0;font-family:${font};font-size:15px;line-height:24px"><a href="${escapeEmailHtml(valid.admin.url)}" style="color:${c.purple};font-weight:700">${escapeEmailHtml(valid.admin.url)}</a></p>${cardClose()}`;
  const also = valid.also.length > 0 ? `${heading("Also this week")}${alsoHtml(valid.also)}` : "";
  const forward = `${paragraph(`Know someone in ${city}? Forward this issue or share ${share}`, `margin:20px 0 8px;font-size:14px;line-height:22px;color:${c.navy}`)}${paragraph(`Was it forwarded to you? Subscribe: ${subscribe}`, `margin:0 0 8px;font-size:14px;line-height:22px;color:${c.navy}`)}`;
  const submitLine = paragraph(`Running an event in ${city}? Submit it: ${submit}`, `margin:0 0 8px;font-size:14px;line-height:22px;color:${c.navy}`);
  const unsubscribe = `<p style="margin:8px 0 0;font-family:${font};font-size:12px;line-height:18px;color:${c.muted}">You get this email because you subscribed to ${escapeEmailHtml(name)}. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.purple};font-weight:700">Unsubscribe</a></p>`;
  const html = emailFrame(`${opening}${paragraph("Benoit", `margin:0 0 20px;font-size:15px;line-height:24px;font-weight:700;color:${c.navy}`)}${heading("This week")}${featured}${plan}${admin}${also}${forward}${submitLine}${unsubscribe}`, {
    locale: "en",
    eyebrow: name,
    title: valid.subject,
  });
  const text = [
    ...valid.opening,
    "Benoit",
    "",
    "This week",
    ...valid.featured.map(featuredText),
    ...(valid.planAhead.length > 0 ? ["", "Plan Ahead", ...valid.planAhead.map(planText)] : []),
    "",
    valid.admin.title,
    valid.admin.body,
    valid.admin.url,
    ...valid.also.flatMap((group) => ["", group.category, ...group.items.map((item) => `${item.label} · ${item.note} · ${item.url}`)]),
    "",
    `Know someone in ${city}? Forward this issue or share ${share}\nWas it forwarded to you? Subscribe: ${subscribe}`,
    `Running an event in ${city}? Submit it: ${submit}`,
  ].join("\n\n");
  return { subject: valid.subject, html, text };
}

/** The test copy: the issue, plus a signed approval button. */
export function cityIssueTestEmail(issue: CityIssue, approveUrl: string): { subject: string; html: string; text: string } {
  const rendered = cityIssueEmail(issue);
  const note = paragraph("This is a test copy. Approve the issue with the button below. The link is valid for 72 hours.");
  const html = rendered.html.replace(
    `<td style="padding:28px 28px 4px">`,
    `<td style="padding:28px 28px 4px">${note}${greenButton("Approve this issue", approveUrl)}`,
  );
  return {
    subject: `[Test] ${rendered.subject}`,
    html,
    text: `This is a test copy. Approve this issue: ${approveUrl}\n\n${rendered.text}`,
  };
}
