"use client";

import { useState } from "react";
import { readDatosFiscales } from "@/features/taxes/datos-fiscales";
import { employmentIncome } from "@/features/taxes/employment-income";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    open: "Rellenar con tus datos fiscales de la Agencia Tributaria",
    steps: [
      "Abre la campaña de Renta en la sede de la Agencia Tributaria y entra en «Datos fiscales» con Cl@ve o tu certificado.",
      "En la página de tus datos, selecciona todo (Ctrl+A o Cmd+A) y cópialo (Ctrl+C o Cmd+C).",
      "Pégalo aquí. NEVIO lo lee en tu navegador y no lo guarda: solo se guardan las cifras cuando pulsas Guardar.",
    ],
    sede: "Abrir la campaña de Renta",
    paste: "Pega aquí el texto de tus datos fiscales",
    nothing: "No se reconoce ninguna tabla de datos fiscales. Copia la página entera, desde el título.",
    employment: (payers: number) => (payers === 1 ? "Trabajo (1 pagador)" : `Trabajo (${payers} pagadores)`),
    gross: "Íntegro",
    social: "Seguridad Social",
    withheld: "Retenciones",
    reducedNet: "Rendimiento neto reducido",
    savings: "Ahorro",
    instalments: "Pagos fraccionados del 130",
    sales: (count: number) => `${count} venta(s) de acciones o fondos: la ganancia necesita el precio de compra, que no viene en los datos. Añádela con el cálculo del ahorro.`,
    otherYear: (year: number, fiscalYear: number) =>
      `Son tus datos de ${year}. Esta ficha es la Renta ${fiscalYear}: sus datos fiscales salen hacia marzo de ${fiscalYear + 1}. NEVIO no los mezcla.`,
    fill: "Rellenar el formulario",
    filled: "Formulario rellenado. Revisa las cifras y pulsa Guardar.",
  },
  en: {
    open: "Fill in from your tax data at the tax agency",
    steps: [
      "Open the Renta campaign on the tax agency's site and go to “Datos fiscales” with Cl@ve or your certificate.",
      "On the page of your data, select everything (Ctrl+A or Cmd+A) and copy it (Ctrl+C or Cmd+C).",
      "Paste it here. NEVIO reads it in your browser and does not keep it: only the figures are kept, when you press Save.",
    ],
    sede: "Open the Renta campaign",
    paste: "Paste the text of your tax data here",
    nothing: "No tax data table is recognised. Copy the whole page, from the title.",
    employment: (payers: number) => (payers === 1 ? "Employment (1 payer)" : `Employment (${payers} payers)`),
    gross: "Gross",
    social: "Social Security",
    withheld: "Withheld",
    reducedNet: "Reduced net income",
    savings: "Savings",
    instalments: "Modelo 130 instalments",
    sales: (count: number) => `${count} sale(s) of shares or funds: the gain needs the purchase price, which the data does not give. Add it with the savings calculation.`,
    otherYear: (year: number, fiscalYear: number) =>
      `This is your ${year} data. This form is the ${fiscalYear} return: its tax data comes out around March ${fiscalYear + 1}. NEVIO does not mix them.`,
    fill: "Fill in the form",
    filled: "Form filled in. Check the figures and press Save.",
  },
} as const;

function asInput(minor: number): string {
  const sign = minor < 0 ? "-" : "";
  const value = Math.abs(minor);
  const cents = String(value % 100).padStart(2, "0");
  return `${sign}${String(Math.trunc(value / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${cents}`;
}

function setField(id: string, minor: number) {
  const input = document.getElementById(id) as HTMLInputElement | null;
  if (input) {
    input.value = asInput(minor);
  }
}

/** Reads the pasted tax data page and fills the Renta form. Nothing leaves the browser until the form is saved. */
export function DatosFiscalesImport({ locale, fiscalYear, activityNetMinor }: { locale: UiLocale; fiscalYear: number; activityNetMinor: number | null }) {
  const t = text[locale];
  const [pasted, setPasted] = useState("");
  const [filled, setFilled] = useState(false);
  const data = pasted.trim() ? readDatosFiscales(pasted) : null;
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const employment = data?.employment
    ? employmentIncome({ grossMinor: data.employment.grossMinor, socialMinor: data.employment.socialMinor, otherIncomeMinor: Math.max(0, activityNetMinor ?? 0) })
    : null;
  const found = data && (data.employment || data.savings || data.instalmentsMinor !== null);
  const sameYear = data?.year === fiscalYear;

  function fill() {
    if (!data) return;
    if (data.employment && employment) {
      setField("employmentGrossMinor", data.employment.grossMinor);
      setField("employmentNetMinor", employment.reducedNetMinor);
      setField("employmentWithholdingsMinor", data.employment.withholdingsMinor);
    }
    if (data.savings) {
      setField("savingsBaseMinor", Math.max(0, data.savings.baseMinor));
      setField("savingsWithholdingsMinor", data.savings.withholdingsMinor);
    }
    if (data.instalmentsMinor !== null) {
      setField("instalmentsMinor", data.instalmentsMinor);
    }
    setFilled(true);
  }

  const line = (label: string, minor: number) => (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="tabular-nums">{money(minor)}</dd>
    </div>
  );

  return (
    <details className="rounded-control border border-sage/40 bg-sage-soft/40 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-sage-ink">{t.open}</summary>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-5 text-ink">
        {t.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <a href="https://sede.agenciatributaria.gob.es/Sede/Renta.html" target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-sage-ink underline underline-offset-2">
        {t.sede}
      </a>
      <label className="mt-3 block text-xs font-medium text-navy">
        {t.paste}
        <textarea
          value={pasted}
          onChange={(event) => {
            setPasted(event.target.value);
            setFilled(false);
          }}
          rows={4}
          spellCheck={false}
          autoComplete="off"
          className="mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 font-mono text-xs"
        />
      </label>
      {data && !found ? <p className="mt-2 text-xs text-danger">{t.nothing}</p> : null}
      {data && found ? (
        <div className="mt-3 space-y-3 text-xs">
          {data.employment && employment ? (
            <dl className="space-y-1">
              <p className="font-semibold text-navy">{t.employment(data.employment.payers)}</p>
              {line(t.gross, data.employment.grossMinor)}
              {line(t.social, data.employment.socialMinor)}
              {line(t.reducedNet, employment.reducedNetMinor)}
              {line(t.withheld, data.employment.withholdingsMinor)}
            </dl>
          ) : null}
          {data.savings ? (
            <dl className="space-y-1">
              <p className="font-semibold text-navy">{t.savings}</p>
              {line(t.savings, data.savings.baseMinor)}
              {line(t.withheld, data.savings.withholdingsMinor)}
            </dl>
          ) : null}
          {data.instalmentsMinor !== null ? <dl>{line(t.instalments, data.instalmentsMinor)}</dl> : null}
          {data.salesToCheck > 0 ? <p className="text-muted">{t.sales(data.salesToCheck)}</p> : null}
          {data.year !== null && !sameYear ? <p className="rounded-control bg-coral-soft px-3 py-2 text-coral-ink">{t.otherYear(data.year, fiscalYear)}</p> : null}
          {sameYear || data.year === null ? (
            <button type="button" onClick={fill} className="rounded-control bg-[#16a34a] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#15803d]">
              {t.fill}
            </button>
          ) : null}
          {filled ? <p className="text-sage-ink" role="status">{t.filled}</p> : null}
        </div>
      ) : null}
    </details>
  );
}
