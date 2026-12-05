import { ArrowRight, HeartPulse } from "lucide-react";
import type { RetaEstimate } from "@/features/social-security/reta";
import type { RetaScaleStep } from "@/features/social-security/overview";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { retaOverviewText } from "@/lib/i18n/reta-overview";

/**
 * The top of the Social Security page, the same in the app and the demo: the monthly contribution,
 * the bracket on the whole 2026 scale, and how the monthly income was worked out.
 */
export function RetaOverview({ locale, estimate, scale }: { locale: UiLocale; estimate: RetaEstimate | null; scale: RetaScaleStep[] }) {
  const t = retaOverviewText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  if (!estimate) {
    return (
      <section className="rounded-card border border-line bg-surface p-6 shadow-card">
        <p className="text-sm leading-6 text-muted">{t.missing}</p>
        <a href="#detalle-reta" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
          {t.change}
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </section>
    );
  }
  const s = estimate.steps;
  const tableName = s.table === "reduced" ? t.reduced(s.bracket) : t.general(s.bracket);
  const highest = Math.max(1, ...scale.map((step) => step.minimumContributionMinor));
  const current = scale.find((step) => step.table === s.table && step.bracket === s.bracket) ?? null;

  return (
    <section className="@container space-y-4">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white shadow-card sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-action/40 blur-3xl" />
        <div className="relative flex flex-col gap-6 @2xl:flex-row @2xl:items-end @2xl:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-white/70">
              <HeartPulse aria-hidden="true" className="h-4 w-4" />
              {t.label}
            </p>
            <p className="mt-2 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
              {money(s.minimumContributionMinor)}
              <span className="text-2xl font-medium text-white/60">{t.perMonth}</span>
            </p>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/75">{t.bracketLine(tableName, money(s.monthlyIncomeMinor))}</p>
          </div>
          <div className="grid gap-3 @2xl:min-w-60">
            <div className="rounded-card bg-white/10 p-4 ring-1 ring-white/15">
              <p className="text-sm text-white/70">{t.perYear}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{money(s.minimumContributionMinor * 12)}</p>
            </div>
            <div className="rounded-card bg-white/10 p-4 ring-1 ring-white/15">
              <p className="text-lg font-semibold tabular-nums">{t.upTo(money(s.maximumContributionMinor))}</p>
              <p className="text-xs leading-5 text-white/65">{t.higherBase}</p>
            </div>
          </div>
        </div>
      </div>

      {scale.length > 0 ? (
        <div className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-base font-semibold text-navy">{t.scaleTitle}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{t.scaleHint}</p>
          <div className="mt-6 flex h-44 items-end gap-1 sm:gap-1.5" role="img" aria-label={`${t.scaleTitle}: ${tableName}`}>
            {scale.map((step) => {
              const here = step === current;
              const height = `${Math.max(8, Math.round((step.minimumContributionMinor / highest) * 100))}%`;
              return (
                <div key={`${step.table}-${step.bracket}`} className="relative flex h-full flex-1 flex-col justify-end">
                  {here ? (
                    <span className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-pill bg-brand-action px-2 py-0.5 text-xs font-semibold text-white">
                      {t.youAreHere}
                    </span>
                  ) : null}
                  <div
                    className={`rounded-t-md ${here ? "bg-brand-action" : step.table === "reduced" ? "bg-sage-soft" : "bg-brand-soft"}`}
                    style={{ height }}
                    title={money(step.minimumContributionMinor)}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-1 text-[10px] font-medium text-muted sm:gap-1.5 sm:text-xs">
            {scale.map((step) => (
              <span key={`${step.table}-${step.bracket}-l`} className={`flex-1 text-center ${step === current ? "font-semibold text-brand-action" : ""}`}>
                {step.table === "reduced" ? "R" : "G"}
                {step.bracket}
              </span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-sage-soft ring-1 ring-line" />
                {t.scaleReduced}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand-soft ring-1 ring-line" />
                {t.scaleGeneral}
              </span>
            </span>
            {current ? (
              <span className="font-semibold text-navy">{t.rangeOf(money(current.fromMinor), current.toMinor === null ? null : money(current.toMinor))}</span>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="rounded-card border border-line bg-surface p-5 shadow-card">
        <h2 className="text-base font-semibold text-navy">{t.flowTitle}</h2>
        <dl className="mt-4 grid gap-2 text-sm @2xl:grid-cols-5 @2xl:gap-3">
          {[
            { label: t.net, value: money(s.netIncomeMinor), sign: "" },
            { label: t.contributions, value: money(s.contributionsMinor), sign: "+" },
            { label: t.deduction(s.deductionPercent), value: money(-s.deductionMinor), sign: "−" },
            { label: t.yearly, value: money(s.yearlyIncomeMinor), sign: "=" },
            { label: t.monthly, value: money(s.monthlyIncomeMinor), sign: "÷ 12" },
          ].map((item, index) => (
            <div key={item.label} className={`flex items-center justify-between gap-3 rounded-control px-3 py-2 @2xl:block ${index === 4 ? "bg-brand-action text-white" : "bg-paper"}`}>
              <dt className={`text-xs ${index === 4 ? "text-white/80" : "text-muted"}`}>
                {item.sign ? <span className="mr-1 font-semibold">{item.sign}</span> : null}
                {item.label}
              </dt>
              <dd className={`font-semibold tabular-nums @2xl:mt-1 ${index === 4 ? "" : "text-navy"}`}>{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs leading-5 text-muted">{t.fromMovements}</p>
        <a href="#detalle-reta" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
          {t.change}
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
