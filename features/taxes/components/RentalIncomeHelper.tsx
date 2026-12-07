"use client";

import { useState } from "react";
import { rentalNetIncome, type RentalReduction } from "@/features/taxes/rental-income";
import { rentalIncome2026 } from "@/features/taxes/rules/es/rental-income";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { helperButton, helperInput, setField, toMinor } from "@/features/taxes/components/helper-input";

const text = {
  es: {
    open: "Calcularlo desde lo cobrado y los gastos",
    rent: "Alquiler cobrado en el año",
    interest: "Intereses del préstamo y reparaciones",
    other: "Otros gastos (IBI, comunidad, seguro, suministros, administración)",
    base: "Precio de compra con gastos, o valor catastral si es mayor",
    building: "% de construcción (valor construcción / valor catastral del recibo del IBI)",
    reduction: "Reducción",
    reductions: {
      older: "60 %: contrato firmado antes del 26 de mayo de 2023",
      general: "50 %: contrato posterior, caso general",
      renovated: "60 %: obras de rehabilitación en los dos años anteriores",
      young: "70 %: inquilino de 18 a 35 años en zona tensionada",
      lowered: "90 %: bajaste el alquiler un 5 % o más en zona tensionada",
      none: "Sin reducción: alquiler turístico, de temporada o local",
    },
    amortisation: "Amortización (3 %)",
    net: "Rendimiento neto",
    reductionLine: "Reducción",
    result: "Rendimiento neto reducido",
    use: "Usar esta cifra",
  },
  en: {
    open: "Work it out from the rent and the costs",
    rent: "Rent received in the year",
    interest: "Loan interest and repairs",
    other: "Other costs (IBI, community fees, insurance, utilities, agency)",
    base: "Purchase price with costs, or cadastral value if higher",
    building: "% building (construction value / cadastral value on the IBI receipt)",
    reduction: "Reduction",
    reductions: {
      older: "60%: contract signed before 26 May 2023",
      general: "50%: later contract, general case",
      renovated: "60%: renovation works in the two years before",
      young: "70%: tenant aged 18 to 35 in a stressed area",
      lowered: "90%: you lowered the rent by 5% or more in a stressed area",
      none: "No reduction: holiday, seasonal or commercial let",
    },
    amortisation: "Amortisation (3%)",
    net: "Net income",
    reductionLine: "Reduction",
    result: "Reduced net income",
    use: "Use this figure",
  },
} as const;

const choices: RentalReduction[] = ["older", "general", "renovated", "young", "lowered", "none"];

/** A side calculation for the rental field of the Renta form. It writes nothing until "Use". */
export function RentalIncomeHelper({ locale, targetId }: { locale: UiLocale; targetId: string }) {
  const t = text[locale];
  const [values, setValues] = useState({ rent: "", interest: "", other: "", base: "", building: "" });
  const [reduction, setReduction] = useState<RentalReduction>("older");
  const result = rentalNetIncome({
    rentMinor: toMinor(values.rent),
    interestAndRepairsMinor: toMinor(values.interest),
    otherExpensesMinor: toMinor(values.other),
    amortisationBaseMinor: toMinor(values.base),
    buildingPercent: toMinor(values.building) / 100,
    reduction,
  });
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const field = (key: keyof typeof values, label: string) => (
    <label className="block text-xs font-medium text-navy">
      {label}
      <input inputMode="decimal" autoComplete="off" value={values[key]} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} className={helperInput} />
    </label>
  );
  const source = rentalIncome2026.sources[0];
  return (
    <details className="rounded-control bg-brand-soft/40 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-brand-action">{t.open}</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {field("rent", t.rent)}
        {field("interest", t.interest)}
        <div className="sm:col-span-2">{field("other", t.other)}</div>
        {field("base", t.base)}
        {field("building", t.building)}
        <label className="block text-xs font-medium text-navy sm:col-span-2">
          {t.reduction}
          <select value={reduction} onChange={(event) => setReduction(event.target.value as RentalReduction)} className={helperInput}>
            {choices.map((choice) => (
              <option key={choice} value={choice}>
                {t.reductions[choice]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <dl className="mt-3 space-y-1 text-xs">
        <div className="flex justify-between gap-3"><dt>{t.amortisation}</dt><dd className="tabular-nums">−{money(result.amortisationMinor)}</dd></div>
        <div className="flex justify-between gap-3"><dt>{t.net}</dt><dd className="tabular-nums">{money(result.netMinor)}</dd></div>
        <div className="flex justify-between gap-3"><dt>{t.reductionLine}</dt><dd className="tabular-nums">−{money(result.reductionMinor)}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-navy">
          {t.result}: <span className="font-semibold tabular-nums">{money(result.reducedNetMinor)}</span>
        </p>
        <button type="button" onClick={() => setField(targetId, result.reducedNetMinor)} className={helperButton}>
          {t.use}
        </button>
      </div>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-muted">
        <li>
          <a href={source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">{source.title}</a>
        </li>
      </ul>
    </details>
  );
}
