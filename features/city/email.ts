import { googleCalendarUrl } from "@/features/city/calendar";
import {
  parseCityIssue,
  type CityAlsoGroup,
  type CityFeatured,
  type CityImage,
  type CityIssue,
  type CityPlanAhead,
} from "@/features/city/issue";
import { weekdayIndex } from "@/features/taxes/rules/dates";
import { emailColors, emailFont, emailFrame, escapeEmailHtml } from "@/lib/email/layout";
import { cityInstagramUrl, siteUrl } from "@/lib/site";

const c = emailColors;
const font = emailFont;
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function cityName(city: CityIssue["city"]): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

function editionName(city: CityIssue["city"]): string {
  return city === "madrid" ? "NEVIO Madrid" : "NEVIO Barcelona";
}

function letterDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const month = match ? months[Number(match[2]) - 1] : undefined;
  if (!match || !month) {
    return iso;
  }
  return `${weekdays[weekdayIndex(iso)]} ${Number(match[3])} ${month}`;
}

function imageSrc(src: string): string {
  return src.startsWith("/city/") ? `${siteUrl}${src}` : src;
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

function categoryLabel(text: string): string {
  return `<p style="margin:16px 0 8px;font-family:${font};font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${c.muted}">${escapeEmailHtml(text)}</p>`;
}

function paragraph(text: string, style = `margin:0 0 12px;font-size:15px;line-height:24px;color:${c.navy}`): string {
  return `<p style="font-family:${font};${style}">${escapeEmailHtml(text)}</p>`;
}

function htmlParagraph(html: string, style: string): string {
  return `<p style="font-family:${font};${style}">${html}</p>`;
}

function imageHtml(image: CityImage): string {
  const photoMargin = image.credit ? "0" : "0 0 12px";
  const photo = `<img src="${escapeEmailHtml(imageSrc(image.src))}" alt="${escapeEmailHtml(image.alt)}" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px;margin:${photoMargin}">`;
  const credit = image.credit
    ? `<p style="margin:6px 0 12px;font-family:${font};font-size:11px;line-height:16px;color:${c.muted}">Photo: ${escapeEmailHtml(image.credit)}</p>`
    : "";
  return `${photo}${credit}`;
}

function calendarLink(title: string, when: string, where: string, details: string): string {
  const calendar = googleCalendarUrl({ title, when, where, details });
  if (!calendar) {
    return "";
  }
  return `<p style="margin:8px 0 0;font-family:${font};font-size:15px;line-height:24px"><a href="${escapeEmailHtml(calendar)}" style="color:${c.purple};text-decoration:underline">Add to calendar</a></p>`;
}

function featuredHtml(card: CityFeatured): string {
  return `<div style="margin:0 0 24px">
${card.image ? imageHtml(card.image) : ""}
<p style="margin:0 0 6px;font-family:${font};font-size:18px;line-height:24px;font-weight:700;color:${c.navy}"><a href="${escapeEmailHtml(card.url)}" style="color:${c.navy};text-decoration:none">${escapeEmailHtml(card.title)}</a></p>
<p style="margin:0 0 8px;font-family:${font};font-size:13px;line-height:20px;color:${c.muted}">${escapeEmailHtml(letterDate(card.when))} · ${escapeEmailHtml(card.where)}</p>
${paragraph(card.body, `margin:0;font-size:15px;line-height:24px;color:${c.navy}`)}
${calendarLink(card.title, card.when, card.where, card.body)}
</div>`;
}

function planHtml(card: CityPlanAhead): string {
  return `<div style="margin:0 0 24px">
${card.image ? imageHtml(card.image) : ""}
<p style="margin:0 0 6px;font-family:${font};font-size:18px;line-height:24px;font-weight:700;color:${c.navy}"><a href="${escapeEmailHtml(card.url)}" style="color:${c.navy};text-decoration:none">${escapeEmailHtml(card.title)}</a></p>
<p style="margin:0 0 8px;font-family:${font};font-size:13px;line-height:20px;color:${c.muted}">Book by ${escapeEmailHtml(letterDate(card.deadline))} · ${escapeEmailHtml(letterDate(card.when))} · ${escapeEmailHtml(card.where)}</p>
${paragraph(card.body, `margin:0;font-size:15px;line-height:24px;color:${c.navy}`)}
${calendarLink(card.title, card.when, card.where, card.body)}
</div>`;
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
      return `${categoryLabel(group.category)}${items}`;
    })
    .join("");
}

function featuredText(card: CityFeatured): string {
  const calendar = googleCalendarUrl({ title: card.title, when: card.when, where: card.where, details: card.body });
  return [`${card.title}`, `${letterDate(card.when)} · ${card.where}`, card.body, card.url, calendar ? `Add to calendar: ${calendar}` : ""]
    .filter(Boolean)
    .join("\n");
}

function planText(card: CityPlanAhead): string {
  const calendar = googleCalendarUrl({ title: card.title, when: card.when, where: card.where, details: card.body });
  return [
    `${card.title}`,
    `Book by ${letterDate(card.deadline)} · ${letterDate(card.when)} · ${card.where}`,
    card.body,
    card.url,
    calendar ? `Add to calendar: ${calendar}` : "",
  ]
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
  const cover = valid.cover ? `<div style="margin:0 0 24px">${imageHtml(valid.cover)}</div>` : "";
  const featured = valid.featured.map(featuredHtml).join("");
  const plan = valid.planAhead.length > 0 ? `${heading("Plan Ahead")}${valid.planAhead.map(planHtml).join("")}` : "";
  const admin = `${heading(valid.admin.title)}<div style="margin:0 0 24px">${paragraph(valid.admin.body, `margin:0 0 8px;font-size:15px;line-height:24px;color:${c.navy}`)}<p style="margin:0;font-family:${font};font-size:15px;line-height:24px"><a href="${escapeEmailHtml(valid.admin.url)}" style="color:${c.purple};font-weight:700">${escapeEmailHtml(valid.admin.url)}</a></p></div>`;
  const also = valid.also.length > 0 ? `${heading("Also this week")}${alsoHtml(valid.also)}` : "";
  const signature = paragraph("Benoit", `margin:20px 0 8px;font-size:15px;line-height:24px;font-weight:700;color:${c.navy}`);
  const linkStyle = `color:${c.purple};font-weight:700`;
  const forward = `${htmlParagraph(`Know someone in ${escapeEmailHtml(city)}? Forward this issue or <a href="${escapeEmailHtml(share)}" style="${linkStyle}">share it</a>.`, `margin:20px 0 8px;font-size:14px;line-height:22px;color:${c.navy}`)}${htmlParagraph(`Was it forwarded to you? <a href="${escapeEmailHtml(subscribe)}" style="${linkStyle}">Subscribe here</a>.`, `margin:0 0 8px;font-size:14px;line-height:22px;color:${c.navy}`)}`;
  const submitLine = htmlParagraph(`Running an event in ${escapeEmailHtml(city)}? <a href="${escapeEmailHtml(submit)}" style="${linkStyle}">Submit it</a>.`, `margin:0 0 8px;font-size:14px;line-height:22px;color:${c.navy}`);
  const unsubscribe = `<p style="margin:8px 0 0;font-family:${font};font-size:12px;line-height:18px;color:${c.muted}">You get this email because you subscribed to ${escapeEmailHtml(name)}. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.purple};font-weight:700">Unsubscribe</a></p>`;
  const html = emailFrame(
    `${opening}${cover}${heading("This week")}${featured}${plan}${admin}${also}${signature}${forward}${submitLine}${unsubscribe}`,
    {
      locale: "en",
      eyebrow: name,
      title: valid.subject,
      instagramUrl: cityInstagramUrl[valid.city],
    },
  );
  const text = [
    ...valid.opening,
    "This week",
    ...valid.featured.map(featuredText),
    ...(valid.planAhead.length > 0 ? ["", "Plan Ahead", ...valid.planAhead.map(planText)] : []),
    "",
    valid.admin.title,
    valid.admin.body,
    valid.admin.url,
    ...valid.also.flatMap((group) => ["", group.category, ...group.items.map((item) => `${item.label} · ${item.note} · ${item.url}`)]),
    "",
    "Benoit",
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
