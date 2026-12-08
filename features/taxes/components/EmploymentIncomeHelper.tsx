"use client";

import { useState } from "react";
import { employmentIncome } from "@/features/taxes/employment-income";
import { employmentIncome2026 } from "@/features/taxes/rules/es/employment-income";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    open: "Calcularlo desde tu certificado de retenciones",
    gross: "Retribuciones íntegras (dinerarias y en especie)",
    social: "Cotizaciones a la Seguridad Social (gastos deducibles)",
    activity: "Rendimiento neto de tu actividad como autónomo",
    activityHint: "NEVIO lo rellena con su estimación del año. Por encima de 6.500 € se pierde la reducción del trabajo.",
    hint: "Tu empresa te da el certificado de retenciones a principios de año. También aparece en tus datos fiscales de Renta Web.",
    net: "Rendimiento neto",
    flat: "Otros gastos",
    reduction: "Reducción del artículo 20",
    lost: "Tu actividad supera 6.500 €, así que no tienes la reducción del trabajo. Por eso la Renta de quien es asalariado y autónomo suele salir a pagar.",
    result: "Rendimiento neto reducido",
    use: "Usar esta cifra",
  },
  en: {
    open: "Work it out from your withholding certificate",
    gross: "Gross pay (cash and in kind)",
    social: "Social Security contributions (deductible expenses)",
    activity: "Net income of your self-employed activity",
    activityHint: "NEVIO fills in its estimate for the year. Above 6,500 EUR the employment reduction is lost.",
    hint: "Your employer gives you the withholding certificate early in the year. It also shows in your Renta Web tax data.",
    net: "Net income",
    flat: "Other expenses",
    reduction: "Article 20 reduction",
    lost: "Your activity earns more than 6,500 EUR, so you lose the employment reduction. That is why the return of someone both employed and self-employed often ends with tax to pay.",
    result: "Reduced net income",
    use: "Use this figure",
  },
} as const;

/** "1.234,56" or "1234.56" to cents; blank is zero. */
function toMinor(value: string): number {
  const clean = value.trim().replace(/\s/g, "");
  if (!clean) return 0;
  // "60.000" is sixty thousand, as Spanish writes it; "1234.56" keeps its decimals.
  const normalised = clean.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(clean) ? clean.replace(/\./g, "").replace(",", ".") : clean;
  const number = Number(normalised);
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 100) : 0;
}

function asInput(minor: number): string {
  const cents = String(minor % 100).padStart(2, "0");
  return `${String(Math.trunc(minor / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${cents}`;
}

/** A side calculation for the employment field of the Renta form. It writes nothing until "Use". */
export function EmploymentIncomeHelper({ locale, targetId, activityNetMinor }: { locale: UiLocale; targetId: string; activityNetMinor: number | null }) {
  const t = text[locale];
  const [values, setValues] = useState({ gross: "", social: "", activity: activityNetMinor !== null ? asInput(Math.max(0, activityNetMinor)) : "" });
  const result = employmentIncome({ grossMinor: toMinor(values.gross), socialMinor: toMinor(values.social), otherIncomeMinor: toMinor(values.activity) });
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const field = (key: keyof typeof values, label: string, hint?: string) => (
    <label className="block text-xs font-medium text-navy">
      {label}
      <input
        inputMode="decimal"
        autoComplete="off"
        value={values[key]}
        onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
        className="mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm"
      />
      {hint ? <span className="mt-1 block font-normal text-muted">{hint}</span> : null}
    </label>
  );
  const source = employmentIncome2026.sources[1];
  return (
    <details className="rounded-control bg-brand-soft/40 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-brand-action">{t.open}</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {field("gross", t.gross)}
        {field("social", t.social)}
        <div className="sm:col-span-2">{field("activity", t.activity, t.activityHint)}</div>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">{t.hint}</p>
      {result.grossMinor > 0 ? (
        <dl className="mt-3 space-y-1 text-xs">
          <div className="flex justify-between gap-3"><dt>{t.flat}</dt><dd className="tabular-nums">−{money(result.otherExpensesMinor)}</dd></div>
          <div className="flex justify-between gap-3"><dt>{t.net}</dt><dd className="tabular-nums">{money(result.netMinor)}</dd></div>
          <div className="flex justify-between gap-3"><dt>{t.reduction}</dt><dd className="tabular-nums">−{money(result.reductionMinor)}</dd></div>
        </dl>
      ) : null}
      {result.reductionLost ? <p className="mt-2 rounded-control bg-coral-soft px-3 py-2 text-xs leading-5 text-coral-ink">{t.lost}</p> : null}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-navy">
          {t.result}: <span className="font-semibold tabular-nums">{money(result.reducedNetMinor)}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            const input = document.getElementById(targetId) as HTMLInputElement | null;
            // The gross pay goes in too: the deduction for low employment income reads it.
            const gross = document.getElementById("employmentGrossMinor") as HTMLInputElement | null;
            if (gross && result.grossMinor > 0) {
              gross.value = asInput(result.grossMinor);
            }
            if (input) {
              input.value = asInput(result.reducedNetMinor);
              input.focus();
            }
          }}
          className="rounded-control bg-[#16a34a] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#15803d]"
        >
          {t.use}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">
        <a href={source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
          {source.title}
        </a>
      </p>
    </details>
  );
}
