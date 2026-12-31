import { articleBySlug, articles } from "@/features/guides/articles";
import { deadlinesForYear, upcomingDeadlines } from "@/features/taxes/calendar";
import type { CommunityId } from "@/features/taxes/communities";
import type { CreditText } from "@/features/taxes/regional-credits";
import { ruleChanges, type RuleChange } from "@/features/taxes/rules/changes";
import { addCalendarDays, weekdayIndex } from "@/features/taxes/rules/dates";
import { regionalCreditsOn } from "@/features/taxes/rules/es/regional-credits";
import { emailColors, emailFont, emailFrame, escapeEmailHtml } from "@/lib/email/layout";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { siteUrl } from "@/lib/site";
import { z } from "zod";

export type DigestDeadline = { models: string; quarter: number; fiscalYear: number; opensOn: string; dueOn: string };
type DigestGuide = { title: string; url: string };

export type MonthlyDigest = {
  /** The month the issue looks back on, as YYYY-MM. */
  month: string;
  changes: RuleChange[];
  guides: DigestGuide[];
  deadlines: DigestDeadline[];
};

export type MoneyTip = { title: string; description: string; url: string };

/** One Magnet headline, title and source kept as published. */
export type DigestNews = { title: string; url: string; source: string };

/** Yesterday's public Magnet feed for the Tuesday issue. */
export const spainNewsUrl = "https://magnet.stackedge.ai/api/public/nevio-news";

export type WeeklyDigest = {
  /** The first Tuesday of the month, when the issue goes out, as YYYY-MM-DD. */
  issueDay: string;
  /** First day after the previous issue, inclusive. The issue day is the last. */
  since: string;
  changes: RuleChange[];
  guides: DigestGuide[];
  deadlines: DigestDeadline[];
  /** One published guide, advanced one step per ISO week. */
  moneyTip: MoneyTip;
  /** Up to five Magnet headlines. Empty when the feed fails or has nothing. */
  news: DigestNews[];
  /** One "Living in Spain" article, advanced one step per ISO week. Null when none is published. */
  livingTip: MoneyTip | null;
};

type DeadlineRow = {
  model: string;
  period: { fiscalYear: number; quarter: number };
  opensOn: string;
  dueOn: string;
};

/** One row per quarter and due date. Modelo 130 and 303 share a line when those dates match. */
export function mergeDeadlineLines(deadlines: readonly DeadlineRow[]): DigestDeadline[] {
  const windows = new Map<string, DigestDeadline>();
  for (const deadline of deadlines) {
    const key = `${deadline.period.fiscalYear}-${deadline.period.quarter}-${deadline.dueOn}`;
    const known = windows.get(key);
    windows.set(
      key,
      known
        ? { ...known, models: `${known.models} y ${deadline.model}` }
        : { models: deadline.model, quarter: deadline.period.quarter, fiscalYear: deadline.period.fiscalYear, opensOn: deadline.opensOn, dueOn: deadline.dueOn },
    );
  }
  return [...windows.values()].sort((left, right) => left.dueOn.localeCompare(right.dueOn) || left.quarter - right.quarter);
}

/** The next filing dates for the confirmation page: merged like the email, and only `count` of them. */
export function nextConfirmationDeadlines(today: string, count = 2): DigestDeadline[] {
  return mergeDeadlineLines(upcomingDeadlines(today)).slice(0, count);
}

/** Filing windows that close within `withinDays` of the issue day, one row per quarter. */
function closingDeadlines(issueDay: string, withinDays: number): DigestDeadline[] {
  const year = Number(issueDay.slice(0, 4));
  const until = addCalendarDays(issueDay, withinDays);
  const open = [...deadlinesForYear(year - 1), ...deadlinesForYear(year)].filter((deadline) => deadline.dueOn >= issueDay && deadline.dueOn <= until);
  return mergeDeadlineLines(open);
}

/** ISO week number of a YYYY-MM-DD day. Week 1 is the week of the year's first Thursday. */
function isoWeekNumber(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((date.getTime() - yearStart.getTime()) / 86_400_000) + 1;
  return Math.ceil(dayOfYear / 7);
}

/**
 * Guides that name money an autónomo can still claim. One per issue, in this order,
 * advanced one step per ISO week, the same way as `regionalIssueCredit`.
 */
export const moneyTipSlugs = [
  "new-activity-income-tax-reduction",
  "reduced-contribution-new-autonomos",
  "self-employed-contribution-2026-spain",
  "autonomo-and-employee-at-the-same-time",
  "deductible-expenses-autonomo-spain-2026",
  "how-to-pay-less-tax-as-autonomo-in-spain",
] as const;

/** Title, description and URL of the guide for this issue, read from the published article. */
export function moneyTipForIssue(issueDay: string): MoneyTip {
  const slug = moneyTipSlugs[(isoWeekNumber(issueDay) - 1) % moneyTipSlugs.length];
  const article = articleBySlug(slug);
  if (!article) {
    throw new Error(`money tip guide missing: ${slug}`);
  }
  return { title: article.title, description: article.description, url: `${siteUrl}/guias/${article.slug}` };
}

/**
 * The "Living in Spain" article of this issue: the published articles of the living category,
 * in their listed order, advanced one step per ISO week. A new living article joins the rotation
 * as soon as it is published.
 */
export function livingTipForIssue(issueDay: string): MoneyTip | null {
  const living = articles.filter((article) => article.category === "living");
  if (living.length === 0) return null;
  const article = living[(isoWeekNumber(issueDay) - 1) % living.length];
  return { title: article.title, description: article.description, url: `${siteUrl}/guias/${article.slug}` };
}

export type RegionalIssueCredit = { id: string; title: CreditText; who: CreditText; sourceUrl: string };

/**
 * The community credit for this issue: the list in `regional-credits`, advanced one step per ISO week.
 * Null when NEVIO has no list for that community on that day.
 */
export function regionalIssueCredit(region: CommunityId, issueDay: string): RegionalIssueCredit | null {
  const rule = regionalCreditsOn(region, issueDay);
  const credits = rule?.value.credits;
  if (!rule || !credits || credits.length === 0) {
    return null;
  }
  const credit = credits[(isoWeekNumber(issueDay) - 1) % credits.length];
  return {
    id: credit.id,
    title: credit.title,
    who: credit.who,
    sourceUrl: `${rule.value.folderUrl}/${credit.page}.html`,
  };
}

export type RegionContactProperties = { region_title: string; region_text: string; region_url: string };

/**
 * The regional block of one issue, as three HTML fragments Resend stores on the contact.
 * An address with no community, or a community with no credit that day, gets three empty strings:
 * the issue template prints the fragments and nothing else, so the block disappears.
 */
export function regionContactProperties(region: CommunityId | null, locale: UiLocale, issueDay: string): RegionContactProperties {
  const credit = region ? regionalIssueCredit(region, issueDay) : null;
  if (!credit) {
    return { region_title: "", region_text: "", region_url: "" };
  }
  const es = locale === "es";
  const c = emailColors;
  const f = emailFont;
  const e = escapeEmailHtml;
  const url = e(credit.sourceUrl);
  return {
    region_title: `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(communityLabel(locale))}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border:1px solid ${c.line};border-radius:14px;border-collapse:separate"><tr><td style="padding:16px 18px"><p style="margin:0 0 8px;font-family:${f};font-size:16px;line-height:22px;font-weight:700;color:${c.navy}">${e(credit.title[locale])}</p>`,
    region_text: `<p style="margin:0 0 12px;font-family:${f};font-size:14px;line-height:22px;color:${c.navy}">${e(credit.who[locale])}</p>`,
    region_url: `<a href="${url}" style="font-family:${f};font-size:13px;font-weight:700;color:${c.purple};text-decoration:none">${e(es ? "Fuente" : "Source")}: ${url}</a></td></tr></table>`,
  };
}

function communityLabel(locale: UiLocale): string {
  return locale === "es" ? "En tu comunidad" : "In your community";
}

function guidesChecked(matches: (checkedOn: string) => boolean): DigestGuide[] {
  return articles.filter((article) => matches(article.checkedOn)).map((article) => ({ title: article.title, url: `${siteUrl}/guias/${article.slug}` }));
}

/** The month before the given day, as YYYY-MM. */
export function previousMonth(day: string): string {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  return month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, "0")}`;
}

/** The Tuesday that falls on day 1 to 7 of that month. */
export function firstTuesdayOfMonth(year: number, month: number): string {
  for (let day = 1; day <= 7; day += 1) {
    const iso = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (weekdayIndex(iso) === 2) {
      return iso;
    }
  }
  throw new Error("No Tuesday in the first seven days.");
}

/** The first Tuesday of the month before the issue day. */
export function previousIssueDay(issueDay: string): string {
  const year = Number(issueDay.slice(0, 4));
  const month = Number(issueDay.slice(5, 7));
  return month === 1 ? firstTuesdayOfMonth(year - 1, 12) : firstTuesdayOfMonth(year, month - 1);
}

const monthNames: Record<UiLocale, readonly string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};

/** Month and year of an issue day, for the subject and the archive title. */
export function issueMonthLabel(issueDay: string, locale: UiLocale): string {
  const month = monthNames[locale][Number(issueDay.slice(5, 7)) - 1] ?? "";
  const year = issueDay.slice(0, 4);
  return locale === "es" ? `${month} de ${year}` : `${month} ${year}`;
}

/**
 * What an issue holds: the rule changes published in the month, the guides checked in it, and
 * the filing windows that close in the 75 days after the issue day, so a quarter that ends with the month is always there. Nothing is invented: an
 * empty month says so.
 */
export function monthlyDigest(issueDay: string): MonthlyDigest {
  const month = previousMonth(issueDay);
  return {
    month,
    changes: ruleChanges().filter((change) => change.date.startsWith(month)),
    guides: guidesChecked((checkedOn) => checkedOn.startsWith(month)),
    deadlines: closingDeadlines(issueDay, 75),
  };
}

const magnetItemSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  source: z.string().min(1),
});

const magnetFeedSchema = z.object({
  items: z.array(z.unknown()),
});

/**
 * The Magnet headlines for this issue, five at most. A timeout, a bad answer or an empty list
 * returns nothing: the issue still goes out, without the block.
 */
export async function readSpainNews(fetcher: typeof fetch = fetch): Promise<DigestNews[]> {
  try {
    const response = await fetcher(spainNewsUrl, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!response.ok) {
      return [];
    }
    const parsed = magnetFeedSchema.safeParse(await response.json());
    if (!parsed.success) {
      return [];
    }
    const items: DigestNews[] = [];
    for (const raw of parsed.data.items) {
      const item = magnetItemSchema.safeParse(raw);
      if (!item.success) {
        continue;
      }
      items.push({ title: item.data.title, url: item.data.url, source: item.data.source });
      if (items.length === 5) {
        break;
      }
    }
    return items;
  } catch {
    return [];
  }
}

/**
 * One monthly issue: rule changes and guides since the previous issue,
 * filing windows that close in the 75 days after it, the money tip, and any Magnet headlines.
 */
export function weeklyDigest(issueDay: string, news: readonly DigestNews[] = []): WeeklyDigest {
  const since = addCalendarDays(previousIssueDay(issueDay), 1);
  const inPeriod = (day: string) => day >= since && day <= issueDay;
  return {
    issueDay,
    since,
    changes: ruleChanges().filter((change) => inPeriod(change.date)),
    guides: guidesChecked(inPeriod),
    deadlines: closingDeadlines(issueDay, 75),
    moneyTip: moneyTipForIssue(issueDay),
    livingTip: livingTipForIssue(issueDay),
    news: news.slice(0, 5),
  };
}

/** Sends as soon as the issue has a money tip, so the first Tuesday still goes out when nothing else changed. */
export function weeklyDigestSends(digest: WeeklyDigest): boolean {
  if (digest.moneyTip) {
    return true;
  }
  const soon = addCalendarDays(digest.issueDay, 21);
  return digest.changes.length > 0 || digest.guides.length > 0 || digest.deadlines.some((item) => item.dueOn <= soon);
}

/** Marker the HTML turns into the unsubscribe link Resend fills in. */
export const unsubscribeMarker = "[[unsubscribe]]";

function noChangeLine(locale: UiLocale): string {
  return locale === "es" ? "Este mes no cambió ninguna de las reglas que usa NEVIO." : "None of the rules NEVIO uses changed this month.";
}

function monthlySwitchLine(locale: UiLocale): string {
  return locale === "es" ? "Esta carta pasa a ser mensual, el primer martes del mes." : "This letter becomes monthly, on the first Tuesday of the month.";
}

function cityNewslettersLine(locale: UiLocale): string {
  return locale === "es"
    ? `NEVIO Barcelona y NEVIO Madrid, cada jueves, en inglés, para expatriados: ${siteUrl}/newsletter`
    : `NEVIO Barcelona and NEVIO Madrid, every Thursday, in English, for expats: ${siteUrl}/newsletter`;
}

function openingParagraphs(digest: WeeklyDigest, locale: UiLocale): string[] {
  const es = locale === "es";
  const lines = [es ? "Hola," : "Hello,"];
  if (digest.issueDay === "2027-01-05") {
    lines.push(monthlySwitchLine(locale));
  }
  lines.push(es ? "Esto es lo que cambió este mes para los autónomos en España." : "This is what changed this month for the self-employed in Spain.");
  return lines;
}

/** The one NEVIO line at the bottom of an issue, with the site link. */
function nevioLine(): string {
  return `NEVIO · ${siteUrl}`;
}

/** Where an issue is read on the site, and where a reader who got it forwarded signs up. */
export function issueUrl(issueDay: string): string {
  return `${siteUrl}/newsletter/${issueDay}`;
}

export const forwardSignupUrl = `${siteUrl}/newsletter?utm_source=forward`;

/** One line per issue that lets it travel: the page to share and the sign-up for whoever received it from a friend. */
function forwardLine(issueDay: string, locale: UiLocale): string {
  return locale === "es"
    ? `¿Conoces a otro autónomo? Reenvíale este correo o comparte ${issueUrl(issueDay)}\n¿Te lo han reenviado? Suscríbete: ${forwardSignupUrl}`
    : `Know another freelancer in Spain? Forward this email or share ${issueUrl(issueDay)}\nWas it forwarded to you? Subscribe: ${forwardSignupUrl}`;
}

/** Subject and plain text of an issue. The HTML is the same text in the brand frame. A region adds one community credit. */
export function digestEmail(digest: WeeklyDigest, locale: UiLocale, region?: CommunityId | null): { subject: string; text: string } {
  const date = (value: string) => formatDate(value, locale);
  const monthOf = issueMonthLabel(digest.issueDay, locale);
  const es = locale === "es";
  const credit = region ? regionalIssueCredit(region, digest.issueDay) : null;
  const blocks: string[] = [];
  blocks.push(openingParagraphs(digest, locale).join("\n\n"));
  if (digest.changes.length === 0) {
    blocks.push(noChangeLine(locale));
  }
  for (const change of digest.changes) {
    blocks.push(`${change.title[locale]}\n${change.body[locale]}\n${es ? "Fuente" : "Source"}: ${change.source.url}`);
  }
  if (digest.news.length > 0) {
    blocks.push([es ? "Este mes en España" : "This month in Spain", ...digest.news.map((item) => `${item.title}: ${item.url} · ${item.source}`)].join("\n"));
  }
  if (digest.livingTip) {
    blocks.push([es ? "Vivir en España" : "Living in Spain", `${digest.livingTip.title}: ${digest.livingTip.url}`, digest.livingTip.description].join("\n"));
  }
  if (credit) {
    blocks.push(`${communityLabel(locale)}\n${credit.title[locale]}\n${credit.who[locale]}\n${es ? "Fuente" : "Source"}: ${credit.sourceUrl}`);
  }
  if (digest.deadlines.length > 0) {
    blocks.push(
      [
        es ? "Próximos plazos:" : "Next deadlines:",
        ...digest.deadlines.map((item) =>
          es
            ? `• Modelo ${item.models}, ${item.quarter}.º trimestre de ${item.fiscalYear}: del ${date(item.opensOn)} al ${date(item.dueOn)}`
            : `• Modelo ${item.models.replace(" y ", " and ")}, Q${item.quarter} ${item.fiscalYear}: ${date(item.opensOn)} to ${date(item.dueOn)}`,
        ),
      ].join("\n"),
    );
  }
  if (digest.moneyTip) {
    blocks.push([es ? "Dinero que quizá no reclamas" : "Money you may be missing", `${digest.moneyTip.title}: ${digest.moneyTip.url}`, digest.moneyTip.description].join("\n"));
  }
  if (digest.guides.length > 0) {
    blocks.push([es ? "Guías nuevas o revisadas (en inglés):" : "New or checked guides:", ...digest.guides.map((guide) => `• ${guide.title}: ${guide.url}`)].join("\n"));
  }
  blocks.push(cityNewslettersLine(locale));
  blocks.push(forwardLine(digest.issueDay, locale));
  blocks.push(nevioLine());
  blocks.push(
    es
      ? `Recibes este correo porque te suscribiste en nevio.stackedge.ai. NEVIO no es un asesor fiscal. ${unsubscribeMarker}`
      : `You get this email because you subscribed on nevio.stackedge.ai. NEVIO is not a tax adviser. ${unsubscribeMarker}`,
  );
  return {
    subject: es ? `NEVIO · Novedades de ${monthOf}` : `NEVIO · What changed in ${monthOf}`,
    text: blocks.join("\n\n"),
  };
}

/**
 * The HTML of an issue, built from the same digest as the text: one card per change with a short
 * source link, the Magnet headlines, a box for the deadlines, the money tip as a card, the guides as links, and one NEVIO line at the bottom.
 * Resend fills in the unsubscribe link.
 */
export function digestHtml(digest: WeeklyDigest, locale: UiLocale): string {
  const { subject } = digestEmail(digest, locale);
  const es = locale === "es";
  const c = emailColors;
  const f = emailFont;
  const e = escapeEmailHtml;
  const date = (value: string) => formatDate(value, locale);
  const intro = openingParagraphs(digest, locale).map((line) => `<p style="margin:0 0 14px;font-family:${f};font-size:15px;line-height:24px;color:${c.navy}">${e(line)}</p>`).join("");
  const changes =
    digest.changes.length === 0
      ? `<p style="margin:0 0 18px;font-family:${f};font-size:15px;line-height:24px;color:${c.muted}">${e(noChangeLine(locale))}</p>`
      : digest.changes
          .map(
            (change) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border:1px solid ${c.line};border-radius:14px;border-collapse:separate"><tr><td style="padding:16px 18px">
<p style="margin:0 0 4px;font-family:${f};font-size:12px;font-weight:700;color:${c.purple}">${e(date(change.date))}</p>
<p style="margin:0 0 8px;font-family:${f};font-size:16px;line-height:22px;font-weight:700;color:${c.navy}">${e(change.title[locale])}</p>
<p style="margin:0 0 12px;font-family:${f};font-size:14px;line-height:22px;color:${c.navy}">${e(change.body[locale])}</p>
<a href="${change.source.url}" style="font-family:${f};font-size:13px;font-weight:700;color:${c.purple};text-decoration:none">${e(es ? "Fuente" : "Source")}: ${e(change.source.publisher)} &rarr;</a>
</td></tr></table>`,
          )
          .join("");
  const newsLabel = es ? "Este mes en España" : "This month in Spain";
  const news =
    digest.news.length === 0
      ? ""
      : `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(newsLabel)}</p>
${digest.news.map((item) => `<p style="margin:0 0 8px;font-family:${f};font-size:14px;line-height:21px"><a href="${e(item.url)}" style="color:${c.purple};font-weight:600;text-decoration:none">${e(item.title)}</a> · ${e(item.source)}</p>`).join("")}`;
  // Fragments only. Empty contact properties leave this block with no text, box or heading.
  const regional = "<!-- regional -->{{{contact.region_title}}}{{{contact.region_text}}}{{{contact.region_url}}}<!-- /regional -->";
  const deadlines =
    digest.deadlines.length === 0
      ? ""
      : `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(es ? "Próximos plazos" : "Next deadlines")}</p>
${digest.deadlines
  .map(
    (item) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;background:${c.navy};border-radius:12px;border-collapse:separate"><tr>
<td style="padding:12px 16px;font-family:${f};font-size:14px;line-height:20px;color:#FFFFFF"><strong>Modelo ${e(es ? item.models : item.models.replace(" y ", " and "))}</strong> · ${e(es ? `${item.quarter}.º trimestre ${item.fiscalYear}` : `Q${item.quarter} ${item.fiscalYear}`)}</td>
<td align="right" style="padding:12px 16px;font-family:${f};font-size:13px;line-height:20px;color:#B9A8FF;white-space:nowrap">${e(es ? `hasta el ${date(item.dueOn)}` : `by ${date(item.dueOn)}`)}</td>
</tr></table>`,
  )
  .join("")}`;
  const living = digest.livingTip
    ? `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(es ? "Vivir en España" : "Living in Spain")}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border:1px solid ${c.line};border-radius:14px;border-collapse:separate"><tr><td style="padding:16px 18px">
<p style="margin:0 0 8px;font-family:${f};font-size:16px;line-height:22px;font-weight:700"><a href="${digest.livingTip.url}" style="color:${c.purple};text-decoration:none">${e(digest.livingTip.title)}</a></p>
<p style="margin:0;font-family:${f};font-size:14px;line-height:22px;color:${c.navy}">${e(digest.livingTip.description)}</p>
</td></tr></table>`
    : "";
  const moneyLabel = es ? "Dinero que quizá no reclamas" : "Money you may be missing";
  const moneyTip = digest.moneyTip
    ? `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(moneyLabel)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border:1px solid ${c.line};border-radius:14px;border-collapse:separate"><tr><td style="padding:16px 18px">
<p style="margin:0 0 8px;font-family:${f};font-size:16px;line-height:22px;font-weight:700"><a href="${digest.moneyTip.url}" style="color:${c.purple};text-decoration:none">${e(digest.moneyTip.title)}</a></p>
<p style="margin:0;font-family:${f};font-size:14px;line-height:22px;color:${c.navy}">${e(digest.moneyTip.description)}</p>
</td></tr></table>`
    : "";
  const guides =
    digest.guides.length === 0
      ? ""
      : `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(es ? "Guías nuevas (en inglés)" : "New guides")}</p>
${digest.guides.map((guide) => `<p style="margin:0 0 8px;font-family:${f};font-size:14px;line-height:21px"><a href="${guide.url}" style="color:${c.purple};font-weight:600;text-decoration:none">${e(guide.title)} &rarr;</a></p>`).join("")}`;
  const cities = `<p style="margin:18px 0 14px;font-family:${f};font-size:14px;line-height:22px;color:${c.navy}">${e(locale === "es" ? "NEVIO Barcelona y NEVIO Madrid, cada jueves, en inglés, para expatriados." : "NEVIO Barcelona and NEVIO Madrid, every Thursday, in English, for expats.")} <a href="${siteUrl}/newsletter" style="color:${c.purple};font-weight:700;text-decoration:none">${e(siteUrl)}/newsletter</a></p>`;
  const forward = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 16px;background:${c.soft};border-radius:14px;border-collapse:separate"><tr><td style="padding:14px 18px;font-family:${f};font-size:14px;line-height:22px;color:${c.navy}">
${e(es ? "¿Conoces a otro autónomo? Reenvíale este correo o comparte" : "Know another freelancer in Spain? Forward this email or share")} <a href="${issueUrl(digest.issueDay)}" style="color:${c.purple};font-weight:700;text-decoration:none">${e(es ? "este número" : "this issue")}</a>.<br>
${e(es ? "¿Te lo han reenviado?" : "Was it forwarded to you?")} <a href="${forwardSignupUrl}" style="color:${c.purple};font-weight:700;text-decoration:none">${e(es ? "Suscríbete aquí" : "Subscribe here")} &rarr;</a>
</td></tr></table>`;
  const closing = `<p style="margin:0 0 10px;font-family:${f};font-size:13px;line-height:20px;color:${c.navy}"><a href="${siteUrl}" style="color:${c.navy};font-weight:700;text-decoration:none">NEVIO</a> · <a href="${siteUrl}" style="color:${c.purple};font-weight:700">${e(siteUrl)}</a></p><p style="margin:0;font-family:${f};font-size:13px;line-height:20px;color:${c.navy}">${e(
    es ? "Recibes este correo porque te suscribiste en nevio.stackedge.ai. NEVIO no es un asesor fiscal." : "You get this email because you subscribed on nevio.stackedge.ai. NEVIO is not a tax adviser.",
  )} <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.purple};font-weight:700">${e(es ? "Darme de baja" : "Unsubscribe")}</a></p>`;
  return emailFrame(`${intro}${changes}${news}${living}${regional}${deadlines}${moneyTip}${guides}${cities}${forward}<div style="height:12px"></div>`, {
    eyebrow: es ? "Newsletter mensual" : "Monthly newsletter",
    title: subject.replace("NEVIO · ", ""),
    locale,
    action: { label: es ? "Ver todas las novedades" : "See all the news", url: `${siteUrl}/novedades` },
    closing,
  });
}
