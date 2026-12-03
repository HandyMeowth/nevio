import { Card } from "@/components/ui/card";
import { daysUntil, type FilingDeadline } from "@/features/taxes/calendar";
import type { FilingModel } from "@/features/taxes/rules/es/filing-deadlines";
import type { RuleSource } from "@/features/taxes/rules/types";
import { formatDate } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { socialText } from "@/lib/i18n/social";

const modelLabels: Record<FilingModel, string> = {
  "130": "Modelo 130",
  "303": "Modelo 303",
};

export function FilingCalendar({
  selfEmployed,
  today,
  deadlines,
  sources,
  locale,
}: {
  selfEmployed: boolean;
  today: string;
  deadlines: readonly FilingDeadline[];
  sources: readonly { model: FilingModel; sources: readonly RuleSource[] }[];
  locale: string;
}) {
  const language = uiLocale(locale);
  const t = socialText[language].calendar;
  const date = (value: string) => formatDate(value, language);
  return (
    <div className="min-w-0 space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
      </header>

      {selfEmployed ? null : (
        <p className="max-w-2xl text-sm leading-6 text-ink">{t.notSelfEmployed}</p>
      )}

      <Card className="p-5">
        <h2 className="text-2xl font-semibold text-navy">{t.beforeTitle}</h2>
        <p className="mt-3 text-sm leading-6 text-ink">
          {t.beforeBody}
        </p>
      </Card>

      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="text-2xl font-semibold text-navy">
          {t.upcoming}
        </h2>
        {deadlines.length === 0 ? (
          <p className="mt-3 text-sm leading-6 text-muted">{t.none}</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {deadlines.map((deadline) => {
              const days = daysUntil(today, deadline.dueOn);
              return (
                <li key={`${deadline.model}-${deadline.period.fiscalYear}-${deadline.period.quarter}`}>
                  <Card className="p-5">
                    <h3 className="text-lg font-semibold text-navy">
                      {modelLabels[deadline.model]} · {t.quarter(deadline.period.quarter, deadline.period.fiscalYear)}
                    </h3>
                    <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="font-semibold text-muted">{t.period}</dt>
                        <dd className="mt-1 text-navy">
                          {date(deadline.period.from)} – {date(deadline.period.to)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-muted">{t.opens}</dt>
                        <dd className="mt-1 text-navy">{date(deadline.opensOn)}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-muted">{t.due}</dt>
                        <dd className="mt-1 text-navy">{date(deadline.dueOn)}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-muted">{t.timeLeft}</dt>
                        <dd className="mt-1 text-navy">{t.days(days)}</dd>
                      </div>
                    </dl>
                    {deadline.shiftedToNextWorkingDay ? <p className="mt-3 text-sm leading-6 text-ink">{t.shifted}</p> : null}
                    {deadline.basis === "computed" ? (
                      <p className="mt-3 text-sm leading-6 text-ink">{t.computed}</p>
                    ) : null}
                    <p className="mt-3 text-xs font-medium text-muted">{t.ruleVersion} {deadline.ruleVersion}</p>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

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
