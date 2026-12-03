"use client";

import { useMemo, useState } from "react";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { quickModelo303, quickModelo303Rates, type QuickModelo303Rate } from "@/features/calculators/modelo303-quick";
import { modelo303BoxOrder, modelo303Quarters } from "@/features/taxes/modelo303";
import { calculatorsText } from "@/lib/i18n/calculators";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { taxesText } from "@/lib/i18n/taxes";
import { transactionsText } from "@/lib/i18n/transactions";

const empty: Record<QuickModelo303Rate, string> = { rate_21: "", rate_10: "", rate_4: "" };

/** Calculated in the browser as the visitor types, with the same estimate as the app. Nothing is sent anywhere. */
export function Modelo303Calculator({ locale, today }: { locale: UiLocale; today: string }) {
  const t = calculatorsText[locale].m303;
  const boxText = taxesText[locale].m303;
  const vatLabels = transactionsText[locale].vat;
  const [quarter, setQuarter] = useState("4");
  const [sales, setSales] = useState(empty);
  const [purchases, setPurchases] = useState(empty);
  const [credits, setCredits] = useState("");
  const result = useMemo(
    () => quickModelo303({ quarter, sales, purchases, credits, calculatedOn: today }),
    [quarter, sales, purchases, credits, today],
  );
  const money = (minor: number) => formatMoney(minor, "EUR", locale);

  return (
    <div className="space-y-6">
      <Field id="quarter" label={t.quarter}>
        <Select id="quarter" value={quarter} onChange={(event) => setQuarter(event.target.value)}>
          {modelo303Quarters.map((value) => (
            <option key={value} value={value}>
              {boxText.quarter(value)}
            </option>
          ))}
        </Select>
      </Field>
      <fieldset>
        <legend className="text-base font-bold text-navy">{t.sales}</legend>
        <p className="mt-1 text-sm leading-6 text-muted">{t.amountHint}</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {quickModelo303Rates.map((rate) => (
            <Field key={rate} id={`sales-${rate}`} label={vatLabels[rate]}>
              <Input id={`sales-${rate}`} inputMode="decimal" autoComplete="off" value={sales[rate]} onChange={(event) => setSales({ ...sales, [rate]: event.target.value })} />
            </Field>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-base font-bold text-navy">{t.purchases}</legend>
        <p className="mt-1 text-sm leading-6 text-muted">{t.purchasesHint}</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {quickModelo303Rates.map((rate) => (
            <Field key={rate} id={`purchases-${rate}`} label={vatLabels[rate]}>
              <Input id={`purchases-${rate}`} inputMode="decimal" autoComplete="off" value={purchases[rate]} onChange={(event) => setPurchases({ ...purchases, [rate]: event.target.value })} />
            </Field>
          ))}
        </div>
      </fieldset>
      <Field id="credits" label={t.credits} hint={t.creditsHint}>
        <Input id="credits" inputMode="decimal" autoComplete="off" value={credits} onChange={(event) => setCredits(event.target.value)} aria-describedby={describedBy("credits", t.creditsHint)} />
      </Field>

      <section aria-live="polite" className="rounded-card border border-line bg-surface p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">{t.result}</h2>
        {result.ok ? (
          <>
            <p className="mt-2 text-2xl font-extrabold text-navy">
              {boxText.meaning[result.estimate.meaning]}: <span className="tabular-nums">{money(result.estimate.boxes["71"])}</span>
            </p>
            <ul className="mt-4 space-y-1 text-sm leading-6 text-ink">
              {modelo303BoxOrder.map((box) => (
                <li key={box} className="flex justify-between gap-4">
                  <span>
                    <span className="font-semibold text-navy">
                      {boxText.box} {box}
                    </span>{" "}
                    · {boxText.boxLabels[box]}
                  </span>
                  <span className="font-semibold text-navy tabular-nums">{money(result.estimate.boxes[box])}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted">{t[result.reason]}</p>
        )}
      </section>
    </div>
  );
}
