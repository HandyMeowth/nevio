import type { FilingDeadline } from "@/features/taxes/calendar";
import { daysUntil } from "@/features/taxes/calendar";
import { fiscalYearStrip, type QuarterState } from "@/features/taxes/fiscal-year";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<
  UiLocale,
  {
    title: (year: number) => string;
    quarter: (quarter: number) => string;
    due: (date: string) => string;
    today: string;
    running: (quarter: number, days: number, date: string) => string;
    over: (year: number) => string;
    states: Record<QuarterState, string>;
    note: string;
  }
> = {
  en: {
    title: (year) => `Your ${year} tax year`,
    quarter: (quarter) => `Q${quarter}`,
    due: (date) => `File by ${date}`,
    today: "Today",
    running: (quarter, days, date) =>
      days >= 0 ? `You are in quarter ${quarter}. It is filed by ${date}, in ${days} days.` : `You are in quarter ${quarter}. It was due on ${date}.`,
    over: (year) => `The ${year} year is over.`,
    states: { past: "Over", current: "Running", ahead: "Ahead" },
    note: "NEVIO does not know what you have filed: it shows the dates, not your filings.",
  },
  es: {
    title: (year) => `Tu año fiscal ${year}`,
    quarter: (quarter) => `${quarter}T`,
    due: (date) => `Hasta el ${date}`,
    today: "Hoy",
    running: (quarter, days, date) =>
      days >= 0
        ? `Estás en el ${quarter}.º trimestre. Se presenta hasta el ${date}, dentro de ${days} días.`
        : `Estás en el ${quarter}.º trimestre. El plazo terminó el ${date}.`,
    over: (year) => `El año ${year} ha terminado.`,
    states: { past: "Pasado", current: "En curso", ahead: "Por venir" },
    note: "NEVIO no sabe lo que has presentado: muestra las fechas, no tus presentaciones.",
  },
};

const fills: Record<QuarterState, string> = {
  past: "bg-brand-soft",
  current: "bg-brand-action",
  ahead: "bg-line",
};

/** The year in one line: four quarters, the day each is due, and where today sits. */
export function FiscalYearStrip({
  year,
  today,
  deadlines,
  locale,
}: {
  year: number;
  today: string;
  deadlines: readonly FilingDeadline[];
  locale: UiLocale;
}) {
  const strip = fiscalYearStrip(year, today, deadlines);
  const t = text[locale];
  const current = strip.current;

  return (
    <section aria-labelledby="fiscal-year-heading" className="rounded-card border border-line bg-surface p-5 shadow-card">
      <h3 id="fiscal-year-heading" className="text-base font-semibold text-navy">
        {t.title(year)}
      </h3>

      <div className="relative mt-5">
        <div className="flex gap-1">
          {strip.quarters.map((quarter) => (
            <div key={quarter.quarter} className="flex-1">
              <div className={`h-2.5 rounded-pill ${fills[quarter.state]}`} />
              <p className={`mt-2 text-xs font-bold ${quarter.state === "current" ? "text-brand-action" : "text-navy"}`}>{t.quarter(quarter.quarter)}</p>
              <p className="text-[11px] leading-4 text-muted">{quarter.dueOn ? t.due(formatDate(quarter.dueOn, locale)) : null}</p>
            </div>
          ))}
        </div>
        {strip.todayPercent !== null ? (
          <div aria-hidden="true" className="pointer-events-none absolute -top-1 bottom-0" style={{ left: `${strip.todayPercent}%` }}>
            <span className="block h-4 w-0.5 -translate-x-1/2 rounded-pill bg-navy" />
            <span className="mt-0.5 block -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-navy">{t.today}</span>
          </div>
        ) : null}
      </div>

      <p className="mt-10 text-sm leading-6 text-ink">
        {current && current.dueOn
          ? t.running(current.quarter, daysUntil(today, current.dueOn), formatDate(current.dueOn, locale))
          : t.over(year)}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted">{t.note}</p>
    </section>
  );
}
