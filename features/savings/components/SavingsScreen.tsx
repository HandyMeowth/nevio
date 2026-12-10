import Link from "next/link";
import { ReviewAsk } from "@/features/reviews/components/ReviewAsk";
import { ArrowRight, BadgeCheck, CircleHelp, Sparkles } from "lucide-react";
import { FairRateCalculator } from "@/features/calculators/components/FairRateCalculator";
import { YearEndSimulator } from "@/features/savings/components/YearEndSimulator";
import type { YearEndBase } from "@/features/savings/year-end";
import { RegionalCredits } from "@/features/savings/components/RegionalCredits";
import { possibleSavingsMinor, type Opportunity, type OpportunityStatus } from "@/features/savings/opportunities";
import type { RegionalCreditsView } from "@/features/savings/regional";
import { creditsWithFigureMinor } from "@/features/taxes/regional-credits";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { savingsText } from "@/lib/i18n/savings";
import { transactionsText } from "@/lib/i18n/transactions";

const badge: Record<OpportunityStatus, string> = {
  applied: "bg-emerald-50 text-emerald-700",
  possible: "bg-brand-soft text-brand-action",
  check: "bg-amber-50 text-amber-800",
};

const icon = { applied: BadgeCheck, possible: Sparkles, check: CircleHelp } as const;

/**
 * The savings NEVIO sees in the year's figures. The same screen in the app and in the demo:
 * only the links differ, through `hrefs`.
 */
export function SavingsScreen({
  locale,
  opportunities,
  hasActivity,
  communityKnown = true,
  hrefs,
  regional = null,
  yearEnd = null,
}: {
  locale: UiLocale;
  opportunities: readonly Opportunity[];
  hasActivity: boolean;
  communityKnown?: boolean;
  hrefs?: Partial<Record<string, string | null>>;
  /** The community's full list of credits. Null when NEVIO has none for that community. */
  regional?: RegionalCreditsView | null;
  /** The figures and the day for the "before 31 December" simulator. Null hides it. */
  yearEnd?: { today: string; base: YearEndBase } | null;
}) {
  const t = savingsText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const fmt = { money, date: (iso: string) => formatDate(iso, locale), category: (id: string) => transactionsText[locale].categories[id] ?? id };
  // The community's list counts its worked-out credits once: the cards for the same credits are not in `opportunities`.
  const total = possibleSavingsMinor(opportunities) + (regional ? creditsWithFigureMinor(regional.lines) : 0);
  const order: OpportunityStatus[] = ["possible", "check", "applied"];
  const sorted = [...opportunities].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || (b.savingMinor ?? 0) - (a.savingMinor ?? 0));

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] bg-navy p-6 text-white shadow-card sm:p-8">
        <p className="text-sm font-medium text-white/70">{t.totalLabel}</p>
        <p className="mt-2 text-5xl font-semibold tracking-tight tabular-nums">{money(total)}</p>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">{hasActivity ? t.totalNote : t.noActivity}</p>
      </section>

      {yearEnd ? <YearEndSimulator locale={locale} today={yearEnd.today} base={yearEnd.base} /> : null}
      {yearEnd ? (
        <FairRateCalculator
          locale={locale}
          today={yearEnd.today}
          defaults={{ monthlyExpensesMinor: Math.round(yearEnd.base.expensesMinor / Math.max(1, Number(yearEnd.today.slice(5, 7)))), community: yearEnd.base.community }}
        />
      ) : null}

      {sorted.length === 0 ? <p className="text-sm text-muted">{t.none}</p> : null}

      <ul className="grid gap-4 lg:grid-cols-2">
        {sorted.map((item) => {
          const Icon = icon[item.status];
          const text = t.items[item.id];
          const route = item.href.slice(1);
          const href = hrefs ? (hrefs[route] ?? null) : item.href;
          return (
            <li key={item.id} className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badge[item.status]}`}>
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                  {t.status[item.status]}
                </span>
                <span className="text-right">
                  <span className={`block text-xl font-semibold tabular-nums ${item.status === "applied" ? "text-muted" : "text-navy"}`}>
                    {item.savingMinor !== null ? money(item.savingMinor) : t.noFigure}
                  </span>
                  {item.savingMinor !== null ? <span className="block text-xs text-muted">{t.perYear}</span> : null}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-navy">{text.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-ink">{text.body(item, fmt)}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <details className="text-xs text-muted">
                  <summary className="cursor-pointer font-semibold">{t.sources}</summary>
                  <ul className="mt-2 space-y-1">
                    {item.sources.map((source) => (
                      <li key={source.url}>
                        <a href={source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
                          {source.title}
                        </a>{" "}
                        · {source.publisher}
                      </li>
                    ))}
                  </ul>
                </details>
                {href ? (
                  <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
                    {t.open}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      {regional ? <RegionalCredits locale={locale} view={regional} /> : null}

      <ReviewAsk locale={locale} />

      <p className="max-w-3xl text-xs leading-5 text-muted">
        {t.disclaimer}
        {communityKnown ? null : ` ${t.noCommunity}`}
      </p>
    </div>
  );
}
