import { FiscalYearStrip } from "@/features/taxes/components/FiscalYearStrip";
import { deadlinesForYear } from "@/features/taxes/calendar";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { YearActivity } from "@/features/activity/monthly";
import { monthlyBars } from "@/features/dashboard/chart";
import { daysUntil, type FilingDeadline } from "@/features/taxes/calendar";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { glanceText } from "@/lib/i18n/glance";
import { uiLocale } from "@/lib/i18n/locale";

const box = { width: 640, height: 220, padding: 18 };

/** A bar with 4 px rounded top corners, square on the baseline. */
function topRounded(x: number, y: number, width: number, height: number): string {
  const r = Math.min(4, width / 2, height);
  return `M${x} ${y + height} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + width - r} Q${x + width} ${y} ${x + width} ${y + r} V${y + height} Z`;
}

/**
 * Every filing date of the year, so the strip can show the quarters that are over too.
 * A year with no filing rule falls back to the dates the page already has.
 */
function yearDeadlines(year: number, upcoming: readonly FilingDeadline[]): readonly FilingDeadline[] {
  try {
    return deadlinesForYear(year);
  } catch {
    return upcoming;
  }
}

/** The year in three figures, a line of monthly income and the next filing dates, as on the brand board. */
export function YearGlance({
  locale,
  year,
  today,
  activity,
  deadlines,
  modelo303Note = null,
}: {
  locale: string;
  year: number;
  today: string;
  /** The figures in EUR, or null when there is no EUR movement this year. */
  activity: YearActivity | null;
  deadlines: readonly FilingDeadline[];
  /** Shown under the dates when NEVIO does not prepare the Modelo 303. The dates stay. */
  modelo303Note?: string | null;
}) {
  const language = uiLocale(locale);
  const t = glanceText[language];
  const money = (minor: number) => formatMoney(minor, "EUR", language);
  const incomes = Array.from({ length: 12 }, (_, index) => activity?.months.find((month) => month.month === index + 1)?.incomeMinor ?? 0);
  const expenses = Array.from({ length: 12 }, (_, index) => activity?.months.find((month) => month.month === index + 1)?.expensesMinor ?? 0);
  const bars = monthlyBars(incomes, expenses, box);
  const floor = box.height - box.padding;
  // Every outflow that moves the net is shown, so the figures add up on screen.
  const stats: readonly (readonly [string, number, string])[] = activity
    ? [
        [t.income, activity.total.incomeMinor, "text-navy"] as const,
        [t.expenses, activity.total.expensesMinor, "text-navy"] as const,
        ...(activity.total.taxSocialMinor !== 0 ? [[t.taxSocial, activity.total.taxSocialMinor, "text-navy"] as const] : []),
        ...(activity.total.otherMinor !== 0 ? [[t.other, activity.total.otherMinor, "text-navy"] as const] : []),
        [t.net, activity.total.netMinor, activity.total.netMinor < 0 ? "text-coral-ink" : "text-sage-ink"] as const,
      ]
    : [];

  return (
    <section aria-labelledby="glance-heading" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="glance-heading" className="text-2xl font-bold tracking-tight text-navy">
          {t.yearTitle(year)}
        </h2>
        <p className="text-sm text-muted">{t.note}</p>
      </div>

      {activity ? (
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {stats.map(([label, minor, tone]) => (
            <Card key={label} className="p-4 sm:p-5">
              <dt className="text-sm font-medium text-muted">{label}</dt>
              <dd className={`mt-2 text-lg font-bold tracking-tight tabular-nums sm:text-3xl ${tone}`}>{money(minor)}</dd>
            </Card>
          ))}
        </dl>
      ) : (
        <Card className="space-y-4 p-5">
          <p className="text-sm leading-6 text-ink">{t.empty}</p>
          <Link href="/transactions/import" className={buttonClassName("primary", "w-full sm:w-auto")}>
            {t.importCsv}
          </Link>
        </Card>
      )}

      {deadlines.length > 0 ? <FiscalYearStrip year={year} today={today} deadlines={yearDeadlines(year, deadlines)} locale={language} /> : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {activity ? (
          <Card className="p-5">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-base font-semibold text-navy">{t.chartTitle}</h3>
              <Link href="/activity" className="text-sm font-semibold text-brand-action underline underline-offset-4">
                {t.seeActivity}
              </Link>
            </div>
            <p className="mt-2 flex gap-4 text-xs text-muted" aria-hidden="true">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand-action" />
                {t.incomeLegend}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-coral" />
                {t.expenseLegend}
              </span>
            </p>
            <figure className="mt-3">
              <svg viewBox={`0 0 ${box.width} ${box.height}`} className="h-auto w-full" role="img" aria-label={t.chartSummary(year)}>
                {[0.25, 0.5, 0.75].map((share) => (
                  <line
                    key={share}
                    x1={box.padding}
                    x2={box.width - box.padding}
                    y1={box.padding + (box.height - box.padding * 2) * share}
                    y2={box.padding + (box.height - box.padding * 2) * share}
                    stroke="var(--line)"
                    strokeWidth="1"
                  />
                ))}
                {bars.map((pair, index) => (
                  <g key={pair.month}>
                    {pair.income.height > 0 ? (
                      <path d={topRounded(pair.x, pair.income.y, pair.width, pair.income.height)} fill="var(--brand-action)">
                        <title>{`${t.months[index]} · ${t.incomeLegend}: ${money(incomes[index])}`}</title>
                      </path>
                    ) : null}
                    {pair.expense.height > 0 ? (
                      <path d={topRounded(pair.x + pair.width + 2, pair.expense.y, pair.width, pair.expense.height)} fill="var(--coral)">
                        <title>{`${t.months[index]} · ${t.expenseLegend}: ${money(Math.abs(expenses[index]))}`}</title>
                      </path>
                    ) : null}
                  </g>
                ))}
                <line x1={box.padding} x2={box.width - box.padding} y1={floor} y2={floor} stroke="var(--line)" strokeWidth="1.5" />
              </svg>
              <figcaption className="mt-1 grid grid-cols-12 text-center text-xs text-muted" aria-hidden="true">
                {t.months.map((month) => (
                  <span key={month}>{month}</span>
                ))}
              </figcaption>
              <ul className="sr-only">
                {incomes.map((minor, index) => (
                  <li key={t.months[index]}>
                    {t.months[index]}: {t.incomeLegend} {money(minor)}, {t.expenseLegend} {money(Math.abs(expenses[index]))}
                  </li>
                ))}
              </ul>
            </figure>
          </Card>
        ) : null}

        {deadlines.length > 0 ? (
          <Card className={`p-5 ${activity ? "" : "lg:col-span-2"}`}>
            <h3 className="flex items-center gap-2 text-base font-semibold text-navy">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand-action">
                <CalendarDays aria-hidden="true" strokeWidth={2.25} className="h-4 w-4" />
              </span>
              {t.deadlinesTitle}
            </h3>
            <ul className="mt-4 space-y-3">
              {deadlines.slice(0, 3).map((deadline) => (
                <li key={`${deadline.model}-${deadline.period.fiscalYear}-${deadline.period.quarter}`} className="flex items-start gap-3 text-sm leading-6">
                  <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-brand-action" />
                  <span>
                    <span className="block font-semibold text-navy">{t.deadline(deadline.model, deadline.period.quarter, deadline.period.fiscalYear)}</span>
                    <span className="text-muted">
                      {formatDate(deadline.dueOn, language)} · {t.inDays(daysUntil(today, deadline.dueOn))}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {modelo303Note ? <p className="mt-3 text-sm leading-6 text-ink">{modelo303Note}</p> : null}
            <Link href="/calendar" className="mt-4 inline-flex text-sm font-semibold text-brand-action underline underline-offset-4">
              {t.seeCalendar}
            </Link>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
