"use client";

import { useMemo, useState } from "react";
import { CalendarClock, PiggyBank, ShoppingBag } from "lucide-react";
import { daysLeftInYear, simulateYearEnd, yearEndLimits, yearEndSources, type YearEndBase } from "@/features/savings/year-end";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { yearEndText } from "@/lib/i18n/year-end";

function Slider({ id, icon, label, hint, value, max, step, display, onChange }: { id: string; icon: React.ReactNode; label: string; hint: string; value: number; max: number; step: number; display: string; onChange: (value: number) => void }) {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold text-navy">
          {icon}
          {label}
        </label>
        <span className="text-lg font-semibold tabular-nums text-navy">{display}</span>
      </div>
      <input id={id} type="range" min={0} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-3 w-full accent-[#16a34a]" />
      <p className="mt-2 text-xs leading-5 text-muted">{hint}</p>
    </div>
  );
}

/**
 * "Before 31 December": two sliders, one figure. The same card in the app and in the demo. Worked
 * out in the page with the annual estimate; nothing is sent or saved.
 */
export function YearEndSimulator({ locale, today, base }: { locale: UiLocale; today: string; base: YearEndBase }) {
  const t = yearEndText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const [expense, setExpense] = useState(50_000);
  const [pension, setPension] = useState(0);
  const result = useMemo(() => simulateYearEnd(base, { expenseMinor: expense, pensionMinor: pension }), [base, expense, pension]);
  const days = daysLeftInYear(today);
  if (!result || result.beforeMinor <= 0 || days === 0) return null;

  const spent = expense + pension;
  const share = result.beforeMinor > 0 ? Math.max(4, Math.round((result.afterMinor / result.beforeMinor) * 100)) : 100;

  return (
    <section aria-labelledby="year-end-title" className="overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-navy px-6 py-4 text-white sm:px-8">
        <h2 id="year-end-title" className="text-xl font-semibold tracking-tight">
          {t.title(base.year)}
        </h2>
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold">
          <CalendarClock aria-hidden="true" className="h-4 w-4" />
          {t.daysLeft(days)}
        </p>
      </div>

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted">{t.intro}</p>
          <Slider
            id="year-end-expense"
            icon={<ShoppingBag aria-hidden="true" className="h-4 w-4 text-brand-action" />}
            label={t.expenseLabel}
            hint={t.expenseHint(money(yearEndLimits.fullDeductionUnitMinor))}
            value={expense}
            max={yearEndLimits.expenseMaxMinor}
            step={5_000}
            display={money(expense)}
            onChange={setExpense}
          />
          <Slider
            id="year-end-pension"
            icon={<PiggyBank aria-hidden="true" className="h-4 w-4 text-brand-action" />}
            label={t.pensionLabel}
            hint={t.pensionHint(money(yearEndLimits.individualPlanMaxMinor))}
            value={pension}
            max={yearEndLimits.pensionMaxMinor}
            step={25_000}
            display={money(pension)}
            onChange={setPension}
          />
        </div>

        <div className="flex flex-col justify-center rounded-card bg-emerald-50 p-5" aria-live="polite">
          <p className="text-sm font-medium text-emerald-900">{t.savingLabel}</p>
          <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums text-[#15803d]">{money(result.savingMinor)}</p>
          <p className="mt-2 text-sm leading-6 text-emerald-900">{spent > 0 ? t.realCost(money(spent), money(Math.max(0, spent - result.savingMinor))) : t.move}</p>

          <dl className="mt-5 space-y-3 text-sm">
            <div>
              <div className="flex justify-between gap-3 text-emerald-900">
                <dt>{t.before}</dt>
                <dd className="font-semibold tabular-nums">{money(result.beforeMinor)}</dd>
              </div>
              <div aria-hidden="true" className="mt-1 h-2.5 rounded-full bg-navy/80" />
            </div>
            <div>
              <div className="flex justify-between gap-3 text-emerald-900">
                <dt>{t.after}</dt>
                <dd className="font-semibold tabular-nums">{money(result.afterMinor)}</dd>
              </div>
              <div aria-hidden="true" className="mt-1 h-2.5 rounded-full bg-emerald-200">
                <div className="h-2.5 rounded-full bg-[#16a34a] transition-[width]" style={{ width: `${share}%` }} />
              </div>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-line px-6 py-4 text-xs leading-5 text-muted sm:px-8">
        <p>{t.caveat}</p>
        <p className="mt-1">
          {t.sources}{" "}
          {yearEndSources.map((source, index) => (
            <span key={source.url}>
              {index > 0 ? " · " : ""}
              <a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {source.publisher}
              </a>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
