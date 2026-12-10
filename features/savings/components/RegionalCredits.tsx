import type { RegionalCreditsView } from "@/features/savings/regional";
import { communityName } from "@/features/taxes/communities";
import { creditsWithFigureMinor } from "@/features/taxes/regional-credits";
import { translateLine } from "@/lib/i18n/assumptions";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { regionalCreditsText } from "@/lib/i18n/regional-credits";

const badge = {
  amount: "bg-emerald-50 text-emerald-700",
  check: "bg-amber-50 text-amber-800",
  excluded: "bg-slate-100 text-muted",
} as const;

/** Every credit the community's official page lists, with a figure where NEVIO can work one out. */
export function RegionalCredits({ locale, view }: { locale: UiLocale; view: RegionalCreditsView }) {
  const t = regionalCreditsText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const total = creditsWithFigureMinor(view.lines);
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="text-xl font-semibold text-navy">{t.title(communityName(view.community))}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-ink">{t.intro(view.lines.length, view.manualYear)}</p>
      {total > 0 ? (
        <p className="mt-3 text-sm font-semibold text-navy">
          {t.withFigure}: <span className="tabular-nums">{money(total)}</span>
        </p>
      ) : null}
      <ul className="mt-4 divide-y divide-line">
        {view.lines.map(({ credit, figure, source }) => (
          <li key={credit.id} className="py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted">{t.categories[credit.category]}</p>
                <h3 className="mt-1 text-base font-semibold text-navy">{credit.title[locale]}</h3>
              </div>
              <div className="text-right">
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badge[figure.status]}`}>{t.status[figure.status]}</span>
                <p className={`mt-1 text-base font-semibold tabular-nums ${figure.status === "amount" ? "text-navy" : "text-muted"}`}>
                  {figure.status === "amount"
                    ? money(figure.amountMinor)
                    : figure.status === "check"
                      ? figure.upToMinor !== null
                        ? t.upTo(money(figure.upToMinor))
                        : t.noFigure
                      : null}
                </p>
              </div>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink">{figure.status === "excluded" ? t.excluded[figure.reason] : credit.who[locale]}</p>
            <p className="mt-1 text-sm leading-6 text-muted">
              {t.howLabel}: {t.how(credit.amount, money)}{" "}
              <a href={source.url} target="_blank" rel="noreferrer" className="font-semibold text-brand-action underline underline-offset-2">
                {t.source}
              </a>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm leading-6 text-ink">{t.next}</p>
      {view.pending ? <p className="mt-2 text-xs leading-5 text-muted">{translateLine(view.pending.reason, locale)}</p> : null}
    </section>
  );
}
