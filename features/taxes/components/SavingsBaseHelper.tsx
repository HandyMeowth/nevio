"use client";

import { useState } from "react";
import { savingsBase, savingsBaseSources } from "@/features/taxes/savings-base";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    open: "Calcularla desde intereses, dividendos y ventas",
    interest: "Intereses de cuentas y depósitos",
    dividends: "Dividendos",
    gains: "Ganancias por ventas de acciones, fondos o ETF",
    losses: "Pérdidas por ventas",
    hint: "Importes brutos, antes de retenciones. Tu bróker o tu banco los da en el informe fiscal del año.",
    result: "Base del ahorro",
    carried: (amount: string) => `${amount} de pérdidas no caben este año: se compensan en los cuatro siguientes.`,
    use: "Usar esta cifra",
    foreign: "Si tienes cuentas, valores o criptomonedas en el extranjero por más de 50.000 € en total, revisa también los modelos 720 y 721.",
  },
  en: {
    open: "Work it out from interest, dividends and sales",
    interest: "Interest from accounts and deposits",
    dividends: "Dividends",
    gains: "Gains from selling shares, funds or ETFs",
    losses: "Losses from sales",
    hint: "Gross amounts, before withholding. Your broker or bank gives them in the year's tax report.",
    result: "Savings base",
    carried: (amount: string) => `${amount} of losses do not fit this year: they offset the next four.`,
    use: "Use this figure",
    foreign: "If you hold accounts, securities or crypto abroad worth over 50,000 EUR in total, also check forms 720 and 721.",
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

/** A side calculation for the savings field of the Renta form. It writes nothing until "Use". */
export function SavingsBaseHelper({ locale, targetId }: { locale: UiLocale; targetId: string }) {
  const t = text[locale];
  const [values, setValues] = useState({ interest: "", dividends: "", gains: "", losses: "" });
  const result = savingsBase({
    interestMinor: toMinor(values.interest),
    dividendsMinor: toMinor(values.dividends),
    gainsMinor: toMinor(values.gains),
    lossesMinor: toMinor(values.losses),
  });
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const field = (key: keyof typeof values, label: string) => (
    <label className="block text-xs font-medium text-navy">
      {label}
      <input
        inputMode="decimal"
        autoComplete="off"
        value={values[key]}
        onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
        className="mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm"
      />
    </label>
  );
  return (
    <details className="rounded-control bg-brand-soft/40 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-brand-action">{t.open}</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {field("interest", t.interest)}
        {field("dividends", t.dividends)}
        {field("gains", t.gains)}
        {field("losses", t.losses)}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">{t.hint}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-navy">
          {t.result}: <span className="font-semibold tabular-nums">{money(result.baseMinor)}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            const input = document.getElementById(targetId) as HTMLInputElement | null;
            if (input) {
              input.value = asInput(result.baseMinor);
              input.focus();
            }
          }}
          className="rounded-control bg-[#16a34a] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#15803d]"
        >
          {t.use}
        </button>
      </div>
      {result.carriedForwardMinor > 0 ? <p className="mt-2 text-xs text-ink">{t.carried(money(result.carriedForwardMinor))}</p> : null}
      <p className="mt-2 text-xs leading-5 text-muted">
        {t.foreign}{" "}
        <a href={savingsBaseSources[0].url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
          {savingsBaseSources[0].title}
        </a>
      </p>
    </details>
  );
}
