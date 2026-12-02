import { Card } from "@/components/ui/card";
import { daysUntil, formatCalendarDate, type FilingDeadline } from "@/features/taxes/calendar";
import type { FilingModel } from "@/features/taxes/rules/es/filing-deadlines";
import type { RuleSource } from "@/features/taxes/rules/types";

const modelLabels: Record<FilingModel, string> = {
  "130": "Modelo 130",
  "303": "Modelo 303",
};

function daysLabel(days: number): string {
  if (days === 0) {
    return "Due today";
  }
  if (days === 1) {
    return "1 day left";
  }
  return `${days} days left`;
}

export function FilingCalendar({
  selfEmployed,
  today,
  deadlines,
  sources,
}: {
  selfEmployed: boolean;
  today: string;
  deadlines: readonly FilingDeadline[];
  sources: readonly { model: FilingModel; sources: readonly RuleSource[] }[];
}) {
  return (
    <div className="min-w-0 space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Calendar</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Filing dates</h1>
        <p className="mt-3 text-lg leading-8 text-muted">Modelo 130 and Modelo 303 windows for the rest of this year and next year.</p>
      </header>

      {selfEmployed ? null : (
        <p className="max-w-2xl text-sm leading-6 text-ink">No self-employment activity is saved on your profile. These dates are shown for information.</p>
      )}

      <Card className="p-5">
        <h2 className="text-2xl font-semibold text-navy">Before you rely on a date</h2>
        <p className="mt-3 text-sm leading-6 text-ink">
          These dates concern self-employed people who file each quarter under direct estimation and the general VAT regime. NEVIO does not know whether you must file. This is not tax advice. NEVIO files nothing. Public holidays are not taken into account.
        </p>
      </Card>

      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="text-2xl font-semibold text-navy">
          Upcoming dates
        </h2>
        {deadlines.length === 0 ? (
          <p className="mt-3 text-sm leading-6 text-muted">No filing date remains in this year or the next.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {deadlines.map((deadline) => {
              const days = daysUntil(today, deadline.dueOn);
              return (
                <li key={`${deadline.model}-${deadline.period.fiscalYear}-${deadline.period.quarter}`}>
                  <Card className="p-5">
                    <h3 className="text-lg font-semibold text-navy">
                      {modelLabels[deadline.model]} · Quarter {deadline.period.quarter} {deadline.period.fiscalYear}
                    </h3>
                    <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="font-semibold text-muted">Period</dt>
                        <dd className="mt-1 text-navy">
                          {formatCalendarDate(deadline.period.from)} – {formatCalendarDate(deadline.period.to)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-muted">Opens</dt>
                        <dd className="mt-1 text-navy">{formatCalendarDate(deadline.opensOn)}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-muted">Due</dt>
                        <dd className="mt-1 text-navy">{formatCalendarDate(deadline.dueOn)}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-muted">Time left</dt>
                        <dd className="mt-1 text-navy">{daysLabel(days)}</dd>
                      </div>
                    </dl>
                    {deadline.shiftedToNextWorkingDay ? <p className="mt-3 text-sm leading-6 text-ink">This date was shifted to the next working day.</p> : null}
                    {deadline.basis === "computed" ? (
                      <p className="mt-3 text-sm leading-6 text-ink">This date is computed, official calendar not published yet.</p>
                    ) : null}
                    <p className="mt-3 text-xs font-medium text-muted">Rule version {deadline.ruleVersion}</p>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-2xl font-semibold text-navy">
          Official sources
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
                      {source.publisher} · Consulted {formatCalendarDate(source.consultedOn)}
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
