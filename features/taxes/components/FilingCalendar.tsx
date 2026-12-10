import { CalendarClock, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { daysUntil, type FilingDeadline } from "@/features/taxes/calendar";
import type { FilingModel } from "@/features/taxes/rules/es/filing-deadlines";
import type { RuleSource } from "@/features/taxes/rules/types";
import { formatDate, monthShort } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { socialText } from "@/lib/i18n/social";

const modelLabels: Record<FilingModel, string> = {
  "111": "Modelo 111",
  "115": "Modelo 115",
  "130": "Modelo 130",
  "131": "Modelo 131",
  "303": "Modelo 303",
  "349": "Modelo 349",
};

/** Deadlines that share a due date are one filing window: Modelo 130 and 303 of a quarter are filed together. */
type FilingWindow = {
  dueOn: string;
  opensOn: string;
  deadlines: FilingDeadline[];
};

function groupByWindow(deadlines: readonly FilingDeadline[]): FilingWindow[] {
  const windows = new Map<string, FilingWindow>();
  for (const deadline of deadlines) {
    const current = windows.get(deadline.dueOn);
    if (current) {
      current.deadlines.push(deadline);
      if (deadline.opensOn < current.opensOn) {
        current.opensOn = deadline.opensOn;
      }
    } else {
      windows.set(deadline.dueOn, { dueOn: deadline.dueOn, opensOn: deadline.opensOn, deadlines: [deadline] });
    }
  }
  return [...windows.values()].sort((left, right) => (left.dueOn < right.dueOn ? -1 : 1));
}

function parts(value: string): { year: number; month: number; day: number } {
  const [year, month, day] = value.split("-").map(Number);
  return { year: year ?? 0, month: month ?? 1, day: day ?? 1 };
}

/** Days between two ISO dates, counted in UTC so no time zone shifts them. */
function dayIndex(from: string, to: string): number {
  const a = parts(from);
  const b = parts(to);
  return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86_400_000);
}

function iso(year: number, month: number, day: number): string {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10);
}

/** Days left decide the colour: red under a week, amber under three weeks, calm otherwise. */
function urgency(days: number): string {
  if (days <= 7) {
    return "bg-coral-soft text-coral-ink";
  }
  if (days <= 21) {
    return "bg-[#fdf1dc] text-[#8a5a00]";
  }
  return "bg-sage-soft text-sage-ink";
}

export function FilingCalendar({
  selfEmployed,
  today,
  deadlines,
  sources,
  locale,
  showHeader = true,
  modelo303Note = null,
}: {
  selfEmployed: boolean;
  today: string;
  deadlines: readonly FilingDeadline[];
  sources: readonly { model: FilingModel; sources: readonly RuleSource[] }[];
  locale: string;
  /** The demo frame already shows the page title. */
  showHeader?: boolean;
  /** Shown under the dates when NEVIO does not prepare the Modelo 303. The dates stay. */
  modelo303Note?: string | null;
}) {
  const language = uiLocale(locale);
  const t = socialText[language].calendar;
  const date = (value: string) => formatDate(value, language);
  const windows = groupByWindow(deadlines);
  const next = windows[0];

  // The timeline runs from the first day of this month over twelve months.
  const start = parts(today);
  const rangeFrom = iso(start.year, start.month, 1);
  const rangeTo = iso(start.year, start.month + 12, 1);
  const rangeDays = dayIndex(rangeFrom, rangeTo);
  const position = (value: string) => Math.min(100, Math.max(0, (dayIndex(rangeFrom, value) / rangeDays) * 100));
  const monthsOnTimeline = Array.from({ length: 12 }, (_, index) => {
    const first = iso(start.year, start.month + index, 1);
    return { key: first, label: monthShort(parts(first).month, language), year: parts(first).year, left: position(first) };
  });

  return (
    <div className="min-w-0 space-y-8">
      {showHeader ? (
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
      ) : null}

      {selfEmployed ? null : <p className="max-w-2xl text-sm leading-6 text-ink">{t.notSelfEmployed}</p>}

      {next ? <NextDeadline window={next} today={today} language={language} /> : <p className="text-sm leading-6 text-muted">{t.none}</p>}

      {windows.length > 0 ? (
        <section aria-labelledby="timeline-heading">
          <h2 id="timeline-heading" className="text-2xl font-semibold text-navy">
            {t.timelineTitle}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">{t.timelineHint}</p>
          <Card className="mt-4 px-5 pb-5 pt-8">
            <div className="relative h-14 rounded-xl bg-paper">
              {monthsOnTimeline.map((month) => (
                <div key={month.key} aria-hidden="true" className="absolute inset-y-0 border-l border-line" style={{ left: `${month.left}%` }} />
              ))}
              {windows
                .filter((window) => window.opensOn < rangeTo)
                .map((window) => {
                  const left = position(window.opensOn);
                  const width = Math.max(1.2, position(window.dueOn) - left);
                  return (
                    <div
                      key={window.dueOn}
                      className="absolute top-1/2 h-6 -translate-y-1/2 rounded-full bg-brand-action shadow-[0_4px_12px_rgba(106,63,242,0.30)]"
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`${window.deadlines.map((deadline) => modelLabels[deadline.model]).join(" + ")} · ${t.dueOn(date(window.dueOn))}`}
                    />
                  );
                })}
              <div className="absolute inset-y-[-6px] w-0.5 rounded bg-coral" style={{ left: `${position(today)}%` }}>
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pill bg-coral px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">
                  {t.today}
                </span>
              </div>
            </div>
            <div className="relative mt-2 h-5 text-[0.7rem] font-medium uppercase text-muted">
              {monthsOnTimeline.map((month, index) => (
                <span
                  key={month.key}
                  className={`absolute pl-1 ${index % 2 === 1 ? "hidden sm:inline" : ""}`}
                  style={{ left: `${month.left}%` }}
                >
                  {month.label}
                  {month.label && parts(month.key).month === 1 ? ` ${month.year}` : ""}
                </span>
              ))}
            </div>
          </Card>
        </section>
      ) : null}

      {windows.length > 0 ? (
        <section aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading" className="text-2xl font-semibold text-navy">
            {t.allDates}
          </h2>
          <ul className="mt-4 space-y-3">
            {windows.map((window) => {
              const days = daysUntil(today, window.dueOn);
              const due = parts(window.dueOn);
              const first = window.deadlines[0];
              return (
                <li key={window.dueOn}>
                  <Card className="flex gap-4 p-4 sm:items-center sm:p-5">
                    <div className="flex w-16 shrink-0 flex-col items-center justify-center self-start rounded-2xl bg-brand-soft py-2 text-brand-action sm:self-center">
                      <span className="text-[0.7rem] font-semibold uppercase">{monthShort(due.month, language)}</span>
                      <span className="text-2xl font-bold leading-7">{due.day}</span>
                      <span className="text-[0.7rem] font-medium">{due.year}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {window.deadlines.map((deadline) => (
                          <span key={deadline.model} className="rounded-pill bg-paper px-2.5 py-1 text-xs font-semibold text-navy ring-1 ring-line">
                            {modelLabels[deadline.model]}
                          </span>
                        ))}
                        <span className={`rounded-pill px-2.5 py-1 text-xs font-semibold ${urgency(days)}`}>{t.days(days)}</span>
                      </div>
                      {first ? (
                        <p className="mt-2 text-sm leading-6 text-navy">
                          <span className="font-semibold">{t.quarter(first.period.quarter, first.period.fiscalYear)}</span>
                          <span className="text-muted">
                            {" "}
                            · {date(first.period.from)} – {date(first.period.to)}
                          </span>
                        </p>
                      ) : null}
                      <p className="text-sm leading-6 text-muted">
                        {t.opensLabel} {date(window.opensOn)} · {t.dueLabel} {date(window.dueOn)}
                      </p>
                      {window.deadlines.some((deadline) => deadline.shiftedToNextWorkingDay) ? (
                        <p className="mt-1 text-xs leading-5 text-muted">{t.shifted}</p>
                      ) : null}
                      {window.deadlines.some((deadline) => deadline.basis === "computed") ? (
                        <p className="mt-1 text-xs leading-5 text-muted">{t.computed}</p>
                      ) : null}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
          {modelo303Note ? <p className="mt-3 text-sm leading-6 text-ink">{modelo303Note}</p> : null}
          <p className="mt-3 text-xs font-medium text-muted">
            {t.ruleVersion} {[...new Set(deadlines.map((deadline) => deadline.ruleVersion))].join(", ")}
          </p>
        </section>
      ) : null}

      <details className="rounded-card border border-line bg-surface p-5 shadow-card">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-semibold text-navy">
          <Info aria-hidden="true" className="h-4 w-4 text-brand-action" />
          {t.beforeShort}
        </summary>
        <p className="mt-3 text-sm leading-6 text-ink">{t.beforeBody}</p>
      </details>

      <section aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-2xl font-semibold text-navy">
          {t.sources}
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {sources.map((entry) => (
            <Card key={entry.model} className="p-5">
              <h3 className="text-lg font-semibold text-navy">{modelLabels[entry.model]}</h3>
              <ul className="mt-3 space-y-3">
                {entry.sources.map((source) => (
                  <li key={source.url} className="text-sm leading-6">
                    <a href={source.url} className="font-semibold text-navy underline decoration-line underline-offset-4" rel="noopener noreferrer" target="_blank">
                      {source.title}
                    </a>
                    <p className="text-muted">
                      {source.publisher} · {t.consulted} {date(source.consultedOn)}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function NextDeadline({ window, today, language }: { window: FilingWindow; today: string; language: "en" | "es" }) {
  const t = socialText[language].calendar;
  const date = (value: string) => formatDate(value, language);
  const days = daysUntil(today, window.dueOn);
  const open = today >= window.opensOn;
  const total = Math.max(1, dayIndex(window.opensOn, window.dueOn));
  const elapsed = open ? Math.min(100, (dayIndex(window.opensOn, today) / total) * 100) : 0;
  const first = window.deadlines[0];
  return (
    <section
      aria-labelledby="next-heading"
      className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-action to-[#4b2bb8] p-6 text-white shadow-[0_18px_40px_rgba(106,63,242,0.30)] sm:p-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="flex items-end gap-2 sm:w-44 sm:shrink-0 sm:flex-col sm:items-start sm:gap-0">
          <span className="text-6xl font-bold leading-none tracking-tight sm:text-7xl">{days}</span>
          <span className="pb-1 text-lg font-medium text-white/80 sm:pb-0">{t.daysWord(days)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p id="next-heading" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-white/80">
            <CalendarClock aria-hidden="true" className="h-4 w-4" />
            {t.nextTitle}
          </p>
          <p className="mt-2 text-2xl font-semibold leading-tight">
            {window.deadlines.map((deadline) => modelLabels[deadline.model]).join(" + ")}
          </p>
          {first ? <p className="mt-1 text-white/85">{t.quarter(first.period.quarter, first.period.fiscalYear)}</p> : null}
          <p className="mt-1 font-semibold">{t.dueOn(date(window.dueOn))}</p>

          <div className="mt-5">
            <div className="relative h-2.5 rounded-full bg-white/25">
              <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${elapsed}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs font-medium text-white/85">
              <span>
                {t.opensLabel} {date(window.opensOn)}
              </span>
              <span>
                {t.dueLabel} {date(window.dueOn)}
              </span>
            </div>
            <p className="mt-3 inline-flex rounded-pill bg-white/15 px-3 py-1 text-sm font-semibold">
              {open ? t.windowOpen : t.opensIn(dayIndex(today, window.opensOn))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
