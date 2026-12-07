"use client";

import { useState } from "react";
import { fifoGains, type Operation } from "@/features/taxes/capital-gains";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { helperButton, helperInput, setField, toMinor } from "@/features/taxes/components/helper-input";

const text = {
  es: {
    open: "Calcular la ganancia de tus ventas de acciones, fondos o ETF",
    hint: "Indica todas las compras de cada valor que vendiste, también las de años anteriores: se venden primero las más antiguas.",
    security: "Valor (ISIN o nombre)",
    kind: "Operación",
    buy: "Compra",
    sell: "Venta",
    date: "Fecha",
    units: "Títulos",
    amount: "Importe con gastos",
    add: "Añadir una operación",
    remove: "Quitar",
    unmatched: (names: string) => `Faltan compras para: ${names}. Esas ventas no se cuentan.`,
    result: "Ganancia o pérdida de 2026",
    use: "Sumar a la base del ahorro",
    funds: "Un traspaso entre fondos de inversión no tributa: no lo pongas como venta.",
  },
  en: {
    open: "Work out the gain on your sales of shares, funds or ETFs",
    hint: "Enter every purchase of each security you sold, including earlier years: the oldest are sold first.",
    security: "Security (ISIN or name)",
    kind: "Operation",
    buy: "Buy",
    sell: "Sell",
    date: "Date",
    units: "Units",
    amount: "Amount with fees",
    add: "Add an operation",
    remove: "Remove",
    unmatched: (names: string) => `Purchases missing for: ${names}. Those sales are not counted.`,
    result: "2026 gain or loss",
    use: "Add to the savings base",
    funds: "A transfer between investment funds is not taxed: do not enter it as a sale.",
  },
} as const;

type Row = { security: string; kind: "buy" | "sell"; date: string; units: string; amount: string };

const empty = (): Row => ({ security: "", kind: "buy", date: "", units: "", amount: "" });

/** A FIFO calculation of the year's gains, added to the savings field of the Renta form on request. */
export function CapitalGainsHelper({ locale, targetId, year }: { locale: UiLocale; targetId: string; year: number }) {
  const t = text[locale];
  const [rows, setRows] = useState<Row[]>([empty(), { ...empty(), kind: "sell" }]);
  const operations: Operation[] = rows
    .filter((row) => row.security.trim() && /^\d{4}-\d{2}-\d{2}$/.test(row.date))
    .map((row) => ({ security: row.security, kind: row.kind, date: row.date, units: Number(row.units.replace(",", ".")) || 0, amountMinor: toMinor(row.amount) }));
  const result = fifoGains(operations, year);
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const update = (index: number, patch: Partial<Row>) => setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <details className="rounded-control bg-brand-soft/40 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-brand-action">{t.open}</summary>
      <p className="mt-2 text-xs leading-5 text-muted">{t.hint}</p>
      <div className="mt-3 space-y-3">
        {rows.map((row, index) => (
          <div key={index} className="grid gap-2 rounded-control border border-line bg-surface p-2 sm:grid-cols-6">
            <label className="block text-xs font-medium text-navy sm:col-span-2">
              {t.security}
              <input value={row.security} onChange={(event) => update(index, { security: event.target.value })} className={helperInput} />
            </label>
            <label className="block text-xs font-medium text-navy">
              {t.kind}
              <select value={row.kind} onChange={(event) => update(index, { kind: event.target.value as Row["kind"] })} className={helperInput}>
                <option value="buy">{t.buy}</option>
                <option value="sell">{t.sell}</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-navy">
              {t.date}
              <input type="date" value={row.date} onChange={(event) => update(index, { date: event.target.value })} className={helperInput} />
            </label>
            <label className="block text-xs font-medium text-navy">
              {t.units}
              <input inputMode="decimal" value={row.units} onChange={(event) => update(index, { units: event.target.value })} className={helperInput} />
            </label>
            <label className="block text-xs font-medium text-navy">
              {t.amount}
              <input inputMode="decimal" value={row.amount} onChange={(event) => update(index, { amount: event.target.value })} className={helperInput} />
            </label>
            {rows.length > 1 ? (
              <button type="button" onClick={() => setRows((current) => current.filter((_, i) => i !== index))} className="text-left text-xs font-semibold text-danger sm:col-span-6">
                {t.remove}
              </button>
            ) : null}
          </div>
        ))}
        <button type="button" onClick={() => setRows((current) => [...current, empty()])} className="text-xs font-semibold text-brand-action underline underline-offset-2">
          {t.add}
        </button>
      </div>
      {result.unmatched.length > 0 ? <p className="mt-2 rounded-control bg-coral-soft px-3 py-2 text-xs text-coral-ink">{t.unmatched(result.unmatched.join(", "))}</p> : null}
      <p className="mt-2 text-xs leading-5 text-muted">{t.funds}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-navy">
          {t.result}: <span className="font-semibold tabular-nums">{money(result.gainMinor)}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            const input = document.getElementById(targetId) as HTMLInputElement | null;
            const current = input ? toMinor(input.value) : 0;
            setField(targetId, Math.max(0, current + result.gainMinor));
          }}
          className={helperButton}
        >
          {t.use}
        </button>
      </div>
    </details>
  );
}
