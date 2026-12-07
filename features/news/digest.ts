import { articles } from "@/features/guides/articles";
import { deadlinesForYear } from "@/features/taxes/calendar";
import { ruleChanges, type RuleChange } from "@/features/taxes/rules/changes";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { siteUrl } from "@/lib/site";

export type MonthlyDigest = {
  /** The month the issue looks back on, as YYYY-MM. */
  month: string;
  changes: RuleChange[];
  guides: { title: string; url: string }[];
  deadlines: { models: string; quarter: number; fiscalYear: number; opensOn: string; dueOn: string }[];
};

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
  const year = Number(issueDay.slice(0, 4));
  const horizon = new Date(`${issueDay}T00:00:00Z`);
  horizon.setUTCDate(horizon.getUTCDate() + 75);
  const until = horizon.toISOString().slice(0, 10);
  const windows = new Map<string, MonthlyDigest["deadlines"][number]>();
  for (const deadline of [...deadlinesForYear(year - 1), ...deadlinesForYear(year)]) {
    if (deadline.dueOn < issueDay || deadline.dueOn > until) {
      continue;
    }
    const key = `${deadline.period.fiscalYear}-${deadline.period.quarter}-${deadline.dueOn}`;
    const known = windows.get(key);
    windows.set(key, known ? { ...known, models: `${known.models} y ${deadline.model}` } : { models: deadline.model, quarter: deadline.period.quarter, fiscalYear: deadline.period.fiscalYear, opensOn: deadline.opensOn, dueOn: deadline.dueOn });
  }
  return {
    month,
    changes: ruleChanges().filter((change) => change.date.startsWith(month)),
    guides: articles.filter((article) => article.checkedOn.startsWith(month)).map((article) => ({ title: article.title, url: `${siteUrl}/guias/${article.slug}` })),
    deadlines: [...windows.values()].sort((left, right) => left.dueOn.localeCompare(right.dueOn)),
  };
}

const monthNames: Record<UiLocale, readonly string[]> = {
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** Marker the HTML turns into the unsubscribe link Resend fills in. */
export const unsubscribeMarker = "[[unsubscribe]]";

/** Subject and plain text of an issue. The HTML is the same text in the brand frame. */
export function digestEmail(digest: MonthlyDigest, locale: UiLocale): { subject: string; text: string } {
  const monthName = `${monthNames[locale][Number(digest.month.slice(5, 7)) - 1]} ${digest.month.slice(0, 4)}`;
  const date = (value: string) => formatDate(value, locale);
  const es = locale === "es";
  const blocks: string[] = [];
  blocks.push(es ? `Hola,\n\nEsto es lo que cambió en ${monthName} para los autónomos en España, y lo que hizo NEVIO con ello.` : `Hello,\n\nThis is what changed in ${monthName} for the self-employed in Spain, and what NEVIO did about it.`);
  if (digest.changes.length === 0) {
    blocks.push(es ? "Este mes no cambió ninguna de las reglas que usa NEVIO." : "None of the rules NEVIO uses changed this month.");
  }
  for (const change of digest.changes) {
    blocks.push(
      `${change.title[locale]}\n${change.body[locale]}\n${es ? "Qué hizo NEVIO" : "What NEVIO did"}: ${change.effect[locale]}\n${es ? "Fuente" : "Source"}: ${change.source.url}`,
    );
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
  blocks.push(es ? `Todas las novedades: ${siteUrl}/novedades` : `All the news: ${siteUrl}/novedades`);
  blocks.push(
    es
      ? `Recibes este correo porque te suscribiste en nevio.stackedge.ai. NEVIO no es un asesor fiscal. ${unsubscribeMarker}`
      : `You get this email because you subscribed on nevio.stackedge.ai. NEVIO is not a tax adviser. ${unsubscribeMarker}`,
  );
  return {
    subject: es ? `NEVIO · Novedades de ${monthName}` : `NEVIO · What changed in ${monthName}`,
    text: blocks.join("\n\n"),
  };
}
