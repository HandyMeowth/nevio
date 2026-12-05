"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Landmark, PiggyBank, Scale, TrendingUp } from "lucide-react";
import { deductibleContributionMinor, monthlyContributionMinor, projectPension } from "@/features/retirement/estimate";
import { estimateAnnualIrpf } from "@/features/taxes/annual-estimate";
import { communities, type CommunityId } from "@/features/taxes/communities";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { retirementText } from "@/lib/i18n/retirement";

export type RetirementPlannerProps = {
  locale: UiLocale;
  /** Total RETA rate, in hundredths of a percent. */
  rateHundredths: number;
  /** The lowest base of the person's bracket today, or null when NEVIO cannot place them. */
  todayBaseMinor: number | null;
  bracketMaxBaseMinor: number | null;
  systemMinBaseMinor: number;
  systemMaxBaseMinor: number;
  /** The year's business figures, for the income tax saving. Null when there is nothing to go on. */
  activity: { incomeMinor: number; expensesMinor: number } | null;
  defaultAge?: number;
  defaultYears?: number;
  defaultCommunity?: CommunityId;
};

function ageParts(months: number): { years: number; months: number } {
  return { years: Math.floor(months / 12), months: months % 12 };
}

function Slider({ id, label, value, min, max, step, display, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; display: string; onChange: (value: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-navy">
          {label}
        </label>
        <span className="text-sm font-semibold tabular-nums text-brand-action">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full accent-[var(--color-brand-action)]"
      />
    </div>
  );
}

/**
 * The retirement screen, the same in the app and the demo: the projected public pension, what a
 * higher base costs and adds, and what a pension plan saves in income tax. Everything is worked
 * out in the page from versioned rules; nothing is sent or saved.
 */
export function RetirementPlanner(props: RetirementPlannerProps) {
  const t = retirementText[props.locale];
  const money = (minor: number) => formatMoney(minor, "EUR", props.locale);
  const todayBase = props.todayBaseMinor ?? props.systemMinBaseMinor;
  const [age, setAge] = useState(props.defaultAge ?? 35);
  const [years, setYears] = useState(props.defaultYears ?? 8);
  const [base, setBase] = useState(todayBase);
  const [plan, setPlan] = useState(150_000);
  const [ppes, setPpes] = useState(true);
  const [community, setCommunity] = useState<CommunityId>(props.defaultCommunity ?? "MD");

  const maxYears = Math.max(0, age - 16);
  const contributed = Math.min(years, maxYears);
  const projection = useMemo(() => projectPension({ ageMonths: age * 12, contributedMonths: contributed * 12, monthlyBaseMinor: base }), [age, contributed, base]);
  const todayProjection = useMemo(() => projectPension({ ageMonths: age * 12, contributedMonths: contributed * 12, monthlyBaseMinor: todayBase }), [age, contributed, todayBase]);
  const retire = ageParts(projection.retirementAgeMonths);
  const done = ageParts(projection.contributedMonths);
  const percent = `${(projection.percentHundredths / 100).toLocaleString(props.locale === "es" ? "es-ES" : "en-GB", { maximumFractionDigits: 2 })} %`;

  const raiseCost = (monthlyContributionMinor(base, props.rateHundredths) - monthlyContributionMinor(todayBase, props.rateHundredths)) * 12;
  const raiseGain = projection.monthlyPensionMinor - todayProjection.monthlyPensionMinor;

  const net = props.activity ? props.activity.incomeMinor - props.activity.expensesMinor : 0;
  const taxSaving = (contributionMinor: number, inPpes: boolean) => {
    if (!props.activity) {
      return { deductible: 0, saving: 0 };
    }
    const deductible = deductibleContributionMinor({ individualMinor: inPpes ? 0 : contributionMinor, ppesMinor: inPpes ? contributionMinor : 0, netIncomeMinor: net });
    const run = (reduction: number) =>
      estimateAnnualIrpf({
        community,
        on: "2026-12-31",
        activity: { incomeMinor: props.activity!.incomeMinor, expensesMinor: props.activity!.expensesMinor, simplifiedModality: false },
        pensionContributionsMinor: reduction,
        withholdingsMinor: 0,
        instalmentsMinor: 0,
      });
    const before = run(0);
    const after = run(deductible);
    return { deductible, saving: before.ok && after.ok ? before.estimate.quota.totalMinor - after.estimate.quota.totalMinor : 0 };
  };
  const planResult = taxSaving(plan, ppes);
  const compare = raiseCost > 0 ? taxSaving(Math.min(raiseCost, 575_000), true) : null;
  const presets = [
    { label: t.bracketMin, value: todayBase },
    ...(props.bracketMaxBaseMinor ? [{ label: t.bracketMax, value: props.bracketMaxBaseMinor }] : []),
    { label: t.systemMax, value: props.systemMaxBaseMinor },
  ];

  return (
    <div className="@container space-y-4">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white shadow-card sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-action/40 blur-3xl" />
        <div className="relative">
          <p className="flex items-center gap-2 text-sm font-medium text-white/70">
            <Landmark aria-hidden="true" className="h-4 w-4" />
            {t.heroLabel}
          </p>
          {projection.noRight ? (
            <p className="mt-3 max-w-xl text-lg leading-7">{t.noRight}</p>
          ) : (
            <p className="mt-2 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
              {money(projection.monthlyPensionMinor)}
              <span className="text-2xl font-medium text-white/60">{t.perMonth}</span>
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded-pill bg-white/10 px-3 py-1 ring-1 ring-white/15">{t.retireAt(retire.years, retire.months)}</span>
            <span className="rounded-pill bg-white/10 px-3 py-1 ring-1 ring-white/15">{t.contributedAt(done.years, done.months)}</span>
            <span className="rounded-pill bg-white/10 px-3 py-1 ring-1 ring-white/15">{t.percentOf(percent)}</span>
            <span className="rounded-pill bg-white/10 px-3 py-1 ring-1 ring-white/15">{t.payments}</span>
          </div>
          {projection.capped ? <p className="mt-3 text-sm text-white/70">{t.capped}</p> : null}
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">{t.youTitle}</h2>
        <div className="mt-4 grid gap-5 @2xl:grid-cols-2">
          <Slider id="age" label={t.age} value={age} min={18} max={66} step={1} display={`${age}`} onChange={setAge} />
          <Slider id="years" label={t.years} value={contributed} min={0} max={maxYears} step={1} display={`${contributed}`} onChange={setYears} />
        </div>
        <div className="mt-5">
          <Slider id="base" label={t.base} value={base} min={props.systemMinBaseMinor} max={props.systemMaxBaseMinor} step={1_000} display={money(base)} onChange={setBase} />
          <div className="mt-3 flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setBase(preset.value)}
                className={`rounded-pill px-3 py-1.5 text-xs font-semibold transition ${base === preset.value ? "bg-navy text-white" : "bg-paper text-navy ring-1 ring-line hover:bg-brand-soft"}`}
              >
                {preset.label} · {money(preset.value)}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            {t.contribution(money(monthlyContributionMinor(base, props.rateHundredths)))} · {t.baseHint}
          </p>
        </div>
      </section>

      <div>
        <h2 className="text-lg font-semibold text-navy">{t.leversTitle}</h2>
        <p className="mt-1 text-sm leading-6 text-muted">{t.leversIntro}</p>
      </div>
      <div className="grid gap-4 @3xl:grid-cols-2">
        <section className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
          <p className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-control bg-brand-soft text-brand-action">
              <TrendingUp aria-hidden="true" className="h-5 w-5" />
            </span>
            <span className="font-semibold text-navy">{t.raiseTitle}</span>
          </p>
          {raiseCost > 0 ? (
            <dl className="mt-4 grid gap-2">
              <div className="rounded-control bg-coral-soft px-3 py-2.5 text-coral-ink">
                <dt className="text-xs font-medium">{t.costLabel}</dt>
                <dd className="text-xl font-semibold tabular-nums">{money(raiseCost)}</dd>
              </div>
              <div className="rounded-control bg-sage-soft px-3 py-2.5 text-sage-ink">
                <dt className="text-xs font-medium">{t.gainLabel}</dt>
                <dd className="text-xl font-semibold tabular-nums">+{money(raiseGain)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm leading-6 text-muted">{t.moveBase}</p>
          )}
        </section>

        <section className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
          <p className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-control bg-sage-soft text-sage-ink">
              <PiggyBank aria-hidden="true" className="h-5 w-5" />
            </span>
            <span className="font-semibold text-navy">{t.planTitle}</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">{t.planIntro}</p>
          <div className="mt-4 space-y-4">
            <Slider id="plan" label={t.planAmount} value={plan} min={0} max={575_000} step={5_000} display={money(plan)} onChange={setPlan} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-navy">
                {t.planKind}
                <select value={ppes ? "ppes" : "individual"} onChange={(event) => setPpes(event.target.value === "ppes")} className="mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm">
                  <option value="ppes">{t.ppes}</option>
                  <option value="individual">{t.individual}</option>
                </select>
              </label>
              <label className="text-sm font-medium text-navy">
                {t.community}
                <select value={community} onChange={(event) => setCommunity(event.target.value as CommunityId)} className="mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm">
                  {communities.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          {props.activity ? (
            <>
              <dl className="mt-4 grid gap-2 sm:grid-cols-3">
                <div className="rounded-control bg-paper px-3 py-2.5">
                  <dt className="text-xs text-muted">{t.deductible}</dt>
                  <dd className="font-semibold tabular-nums text-navy">{money(planResult.deductible)}</dd>
                </div>
                <div className="rounded-control bg-sage-soft px-3 py-2.5 text-sage-ink">
                  <dt className="text-xs">{t.saving}</dt>
                  <dd className="font-semibold tabular-nums">{money(planResult.saving)}</dd>
                </div>
                <div className="rounded-control bg-brand-soft px-3 py-2.5 text-brand-action">
                  <dt className="text-xs">{t.netCost}</dt>
                  <dd className="font-semibold tabular-nums">{money(plan - planResult.saving)}</dd>
                </div>
              </dl>
              {planResult.deductible < plan ? <p className="mt-2 text-xs text-muted">{t.capNote(money(planResult.deductible))}</p> : null}
            </>
          ) : (
            <p className="mt-4 text-sm leading-6 text-muted">{t.noActivity}</p>
          )}
        </section>
      </div>

      {compare && props.activity ? (
        <section className="rounded-card border border-brand-action/30 bg-brand-soft/50 p-5">
          <p className="flex items-center gap-2 font-semibold text-navy">
            <Scale aria-hidden="true" className="h-5 w-5 text-brand-action" />
            {t.compareTitle}
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-ink">
            <li className="flex gap-2">
              <ArrowUpRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-brand-action" />
              {t.compareRaise(money(raiseCost), money(raiseGain))}
            </li>
            <li className="flex gap-2">
              <ArrowUpRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-sage-ink" />
              {t.comparePlan(money(Math.min(raiseCost, 575_000)), money(compare.saving))}
            </li>
          </ul>
          <p className="mt-3 text-xs leading-5 text-muted">{t.compareNote}</p>
        </section>
      ) : null}
    </div>
  );
}
