import type { FilingDeadline } from "@/features/taxes/calendar";
import { addCalendarDays } from "@/features/taxes/rules/dates";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<UiLocale, { name: string; summary: (models: string, quarter: number, year: number) => string; description: (from: string, url: string) => string }> = {
  en: {
    name: "NEVIO: filing dates for the self-employed in Spain",
    summary: (models, quarter, year) => `Last day: Modelo ${models}, Q${quarter} ${year}`,
    description: (from, url) => `The window opens on ${from}. Informative date from NEVIO. Check it on the AEAT calendar. ${url}`,
  },
  es: {
    name: "NEVIO: plazos fiscales para autónomos",
    summary: (models, quarter, year) => `Último día: Modelo ${models}, ${quarter}T ${year}`,
    description: (from, url) => `El plazo se abre el ${from}. Fecha informativa de NEVIO. Compruébala en el calendario de la AEAT. ${url}`,
  },
};

function compact(iso: string): string {
  return iso.replaceAll("-", "");
}

/** Escapes a text value as RFC 5545 asks. */
function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/**
 * The filing dates as a calendar file. One all-day event per closing day and quarter,
 * naming every model due that day. `stamp` is the creation time, as YYYYMMDDTHHMMSSZ.
 */
export function filingCalendarIcs(deadlines: readonly FilingDeadline[], locale: UiLocale, stamp: string, siteUrl: string): string {
  const t = text[locale];
  const groups = new Map<string, FilingDeadline[]>();
  for (const deadline of deadlines) {
    const key = `${deadline.dueOn}|${deadline.period.fiscalYear}|${deadline.period.quarter}`;
    groups.set(key, [...(groups.get(key) ?? []), deadline]);
  }
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NEVIO//Filing dates//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${escapeText(t.name)}`];
  for (const [key, group] of [...groups.entries()].sort(([left], [right]) => left.localeCompare(right))) {
    const first = group[0];
    if (!first) {
      continue;
    }
    const models = group.map((item) => item.model).sort().join(locale === "es" ? " y " : " and ");
    const opensOn = group.map((item) => item.opensOn).sort()[0] ?? first.opensOn;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${key.replaceAll("|", "-")}@nevio.stackedge.ai`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(first.dueOn)}`,
      `DTEND;VALUE=DATE:${compact(addCalendarDays(first.dueOn, 1))}`,
      `SUMMARY:${escapeText(t.summary(models, first.period.quarter, first.period.fiscalYear))}`,
      `DESCRIPTION:${escapeText(t.description(opensOn, siteUrl))}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
