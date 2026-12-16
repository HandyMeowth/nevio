import { articles } from "@/features/guides/articles";
import { deadlinesForYear } from "@/features/taxes/calendar";
import { ruleChanges, type RuleChange } from "@/features/taxes/rules/changes";
import { addCalendarDays } from "@/features/taxes/rules/dates";
import { emailColors, emailFont, emailFrame, escapeEmailHtml } from "@/lib/email/layout";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { siteUrl } from "@/lib/site";

type DigestDeadline = { models: string; quarter: number; fiscalYear: number; opensOn: string; dueOn: string };
type DigestGuide = { title: string; url: string };

export type MonthlyDigest = {
  /** The month the issue looks back on, as YYYY-MM. */
  month: string;
  changes: RuleChange[];
  guides: DigestGuide[];
  deadlines: DigestDeadline[];
};

export type WeeklyDigest = {
  /** The Tuesday the issue goes out, as YYYY-MM-DD. */
  issueDay: string;
  /** First day of the seven days the issue looks back on, inclusive. The issue day is the last. */
  since: string;
  changes: RuleChange[];
  guides: DigestGuide[];
  deadlines: DigestDeadline[];
};

/** Filing windows that close within `withinDays` of the issue day, one row per quarter. */
function closingDeadlines(issueDay: string, withinDays: number): DigestDeadline[] {
  const year = Number(issueDay.slice(0, 4));
  const until = addCalendarDays(issueDay, withinDays);
  const windows = new Map<string, DigestDeadline>();
  for (const deadline of [...deadlinesForYear(year - 1), ...deadlinesForYear(year)]) {
    if (deadline.dueOn < issueDay || deadline.dueOn > until) {
      continue;
    }
    const key = `${deadline.period.fiscalYear}-${deadline.period.quarter}-${deadline.dueOn}`;
    const known = windows.get(key);
    windows.set(key, known ? { ...known, models: `${known.models} y ${deadline.model}` } : { models: deadline.model, quarter: deadline.period.quarter, fiscalYear: deadline.period.fiscalYear, opensOn: deadline.opensOn, dueOn: deadline.dueOn });
  }
  return [...windows.values()].sort((left, right) => left.dueOn.localeCompare(right.dueOn));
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

/**
 * One Tuesday issue: rule changes and guides from the seven days ending on the issue day,
 * and filing windows that close in the 75 days after it.
 */
export function weeklyDigest(issueDay: string): WeeklyDigest {
  const since = addCalendarDays(issueDay, -6);
  const inWeek = (day: string) => day >= since && day <= issueDay;
  return {
    issueDay,
    since,
    changes: ruleChanges().filter((change) => inWeek(change.date)),
    guides: guidesChecked(inWeek),
    deadlines: closingDeadlines(issueDay, 75),
  };
}

/** A week with no change, no guide and no deadline inside 21 days is not sent. */
export function weeklyDigestSends(digest: WeeklyDigest): boolean {
  const soon = addCalendarDays(digest.issueDay, 21);
  return digest.changes.length > 0 || digest.guides.length > 0 || digest.deadlines.some((item) => item.dueOn <= soon);
}

/** Marker the HTML turns into the unsubscribe link Resend fills in. */
export const unsubscribeMarker = "[[unsubscribe]]";

function noChangeLine(locale: UiLocale): string {
  return locale === "es" ? "Esta semana no cambió ninguna de las reglas que usa NEVIO." : "None of the rules NEVIO uses changed this week.";
}

/** The one NEVIO line at the bottom of an issue, with the site link. */
function nevioLine(): string {
  return `NEVIO · ${siteUrl}`;
}

/** Subject and plain text of an issue. The HTML is the same text in the brand frame. */
export function digestEmail(digest: WeeklyDigest, locale: UiLocale): { subject: string; text: string } {
  const date = (value: string) => formatDate(value, locale);
  const weekOf = date(digest.issueDay);
  const es = locale === "es";
  const blocks: string[] = [];
  blocks.push(es ? "Hola,\n\nEsto es lo que cambió esta semana para los autónomos en España." : "Hello,\n\nThis is what changed this week for the self-employed in Spain.");
  if (digest.changes.length === 0) {
    blocks.push(noChangeLine(locale));
  }
  for (const change of digest.changes) {
    blocks.push(`${change.title[locale]}\n${change.body[locale]}\n${es ? "Fuente" : "Source"}: ${change.source.url}`);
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
  if (digest.guides.length > 0) {
    blocks.push([es ? "Guías nuevas o revisadas (en inglés):" : "New or checked guides:", ...digest.guides.map((guide) => `• ${guide.title}: ${guide.url}`)].join("\n"));
  }
  blocks.push(nevioLine());
  blocks.push(
    es
      ? `Recibes este correo porque te suscribiste en nevio.stackedge.ai. NEVIO no es un asesor fiscal. ${unsubscribeMarker}`
      : `You get this email because you subscribed on nevio.stackedge.ai. NEVIO is not a tax adviser. ${unsubscribeMarker}`,
  );
  return {
    subject: es ? `NEVIO · Novedades de la semana del ${weekOf}` : `NEVIO · What changed in the week of ${weekOf}`,
    text: blocks.join("\n\n"),
  };
}

/**
 * The HTML of an issue, built from the same digest as the text: one card per change with a short
 * source link, a box for the deadlines, the guides as links, and one NEVIO line at the bottom.
 * Resend fills in the unsubscribe link.
 */
export function digestHtml(digest: WeeklyDigest, locale: UiLocale): string {
  const { subject, text } = digestEmail(digest, locale);
  const es = locale === "es";
  const c = emailColors;
  const f = emailFont;
  const e = escapeEmailHtml;
  const date = (value: string) => formatDate(value, locale);
  const intro = text.split("\n\n").slice(0, 2).map((line) => `<p style="margin:0 0 14px;font-family:${f};font-size:15px;line-height:24px;color:${c.navy}">${e(line)}</p>`).join("");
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
  const guides =
    digest.guides.length === 0
      ? ""
      : `<p style="margin:18px 0 8px;font-family:${f};font-size:16px;font-weight:700;color:${c.navy}">${e(es ? "Guías nuevas (en inglés)" : "New guides")}</p>
${digest.guides.map((guide) => `<p style="margin:0 0 8px;font-family:${f};font-size:14px;line-height:21px"><a href="${guide.url}" style="color:${c.purple};font-weight:600;text-decoration:none">${e(guide.title)} &rarr;</a></p>`).join("")}`;
  const closing = `<p style="margin:0 0 10px;font-family:${f};font-size:13px;line-height:20px;color:${c.navy}"><a href="${siteUrl}" style="color:${c.navy};font-weight:700;text-decoration:none">NEVIO</a> · <a href="${siteUrl}" style="color:${c.purple};font-weight:700">${e(siteUrl)}</a></p><p style="margin:0;font-family:${f};font-size:13px;line-height:20px;color:${c.navy}">${e(
    es ? "Recibes este correo porque te suscribiste en nevio.stackedge.ai. NEVIO no es un asesor fiscal." : "You get this email because you subscribed on nevio.stackedge.ai. NEVIO is not a tax adviser.",
  )} <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${c.purple};font-weight:700">${e(es ? "Darme de baja" : "Unsubscribe")}</a></p>`;
  return emailFrame(`${intro}${changes}${deadlines}${guides}<div style="height:12px"></div>`, {
    eyebrow: es ? "Newsletter semanal" : "Weekly newsletter",
    title: subject.replace("NEVIO · ", ""),
    locale,
    action: { label: es ? "Ver todas las novedades" : "See all the news", url: `${siteUrl}/novedades` },
    closing,
  });
}
