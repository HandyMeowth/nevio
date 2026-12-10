"use client";

import { useMemo, useState } from "react";
import { Select } from "@/components/ui/select";
import { fairRate } from "@/features/calculators/fair-rate";
import { communities, type CommunityId } from "@/features/taxes/communities";
import { fairRateText } from "@/lib/i18n/fair-rate";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

function Slider({ id, label, hint, value, min, max, step, display, onChange }: { id: string; label: string; hint?: string; value: number; min: number; max: number; step: number; display: string; onChange: (value: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-navy">
          {label}
        </label>
        <span className="shrink-0 whitespace-nowrap text-base font-semibold tabular-nums text-navy">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-2 w-full accent-[#16a34a]" />
      {hint ? <p className="mt-1 text-xs leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}

const parts = [
  { key: "netMinor", color: "#16a34a", label: "net" },
  { key: "incomeTaxMinor", color: "#1e1b4b", label: "incomeTax" },
  { key: "contributionMinor", color: "#7c5cff", label: "contribution" },
  { key: "expensesMinor", color: "#94a3b8", label: "expensesShort" },
] as const;

/**
 * "Do you charge enough?": four sliders, one rate. The same card on the public calculator, in the
 * app and in the demo. Worked out in the page from the 2026 rules; nothing is sent or saved.
 */
export function FairRateCalculator({ locale, today, defaults }: { locale: UiLocale; today: string; defaults?: { monthlyExpensesMinor?: number; community?: CommunityId } }) {
  const t = fairRateText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const round = (minor: number) => formatMoney(Math.round(minor / 100) * 100, "EUR", locale).replace(/[,.]00/, "");
  const [target, setTarget] = useState(250_000);
  const [expenses, setExpenses] = useState(Math.min(300_000, Math.round((defaults?.monthlyExpensesMinor ?? 30_000) / 5_000) * 5_000));
  const [hours, setHours] = useState(25);
  const [weeksOff, setWeeksOff] = useState(6);
  const [community, setCommunity] = useState<CommunityId>(defaults?.community ?? "MD");
  const result = useMemo(
    () => fairRate({ targetNetMonthlyMinor: target, monthlyExpensesMinor: expenses, community, billableHoursPerWeek: hours, weeksOff, calculatedOn: today }),
    [target, expenses, community, hours, weeksOff, today],
  );

  return (
    <section aria-labelledby="fair-rate-title" className="overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-card">
      <div className="px-6 pt-6 sm:px-8 sm:pt-8">
        <h2 id="fair-rate-title" className="text-xl font-semibold tracking-tight text-navy">
          {t.cardTitle}
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.cardIntro}</p>
      </div>
      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Slider id="fair-target" label={t.target} hint={t.targetHint} value={target} min={100_000} max={800_000} step={10_000} display={round(target)} onChange={setTarget} />
          <Slider id="fair-expenses" label={t.expenses} hint={t.expensesHint} value={expenses} min={0} max={300_000} step={5_000} display={round(expenses)} onChange={setExpenses} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider id="fair-hours" label={t.hours} hint={t.hoursHint} value={hours} min={5} max={40} step={1} display={t.hoursUnit(hours)} onChange={setHours} />
            <Slider id="fair-weeks" label={t.weeksOff} value={weeksOff} min={0} max={16} step={1} display={t.weeksUnit(weeksOff)} onChange={setWeeksOff} />
          </div>
          <div>
            <label htmlFor="fair-community" className="text-sm font-semibold text-navy">
              {t.community}
            </label>
            <Select id="fair-community" className="mt-2" value={community} onChange={(event) => setCommunity(event.target.value as CommunityId)}>
              {communities.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="rounded-card bg-navy p-5 text-white" aria-live="polite">
          {result.ok ? (
            <>
              <p className="text-sm font-medium text-white/70">{t.resultLabel}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-5xl font-semibold tracking-tight tabular-nums">{money(result.rate.hourlyMinor)}</span>
                <span className="text-sm text-white/70">{t.perHour}</span>
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-control bg-white/10 p-3">
                  <dd className="text-lg font-semibold tabular-nums">{round(result.rate.dailyMinor)}</dd>
                  <dt className="text-xs text-white/70">{t.perDay}</dt>
                </div>
                <div className="rounded-control bg-white/10 p-3">
                  <dd className="text-lg font-semibold tabular-nums">{round(result.rate.monthlyRevenueMinor)}</dd>
                  <dt className="text-xs text-white/70">{t.perMonth}</dt>
                </div>
              </dl>

              <p className="mt-5 text-sm font-medium text-white/70">{t.splitTitle}</p>
              <div aria-hidden="true" className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-full">
                {parts.map((part) => (
                  <div key={part.key} style={{ width: `${(result.rate.split[part.key] / result.rate.yearlyRevenueMinor) * 100}%`, backgroundColor: part.color === "#1e1b4b" ? "#c7d2fe" : part.color }} />
                ))}
              </div>
              <ul className="mt-3 space-y-1.5 text-sm">
                {parts.map((part) => (
                  <li key={part.key} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: part.color === "#1e1b4b" ? "#c7d2fe" : part.color }} />
                      {t[part.label]}
                    </span>
                    <span className="tabular-nums text-white/90">
                      {Math.round((result.rate.split[part.key] / result.rate.yearlyRevenueMinor) * 100)} % · {round(result.rate.split[part.key] / 12)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-white/60">
                {t.hoursYear(result.rate.billableHours)}. {t.vatNote}
              </p>
            </>
          ) : (
            <p className="text-sm leading-6 text-white/80">{result.reason === "rules" ? t.unavailable : t.tooHigh}</p>
          )}
        </div>
      </div>
    </section>
  );
}
