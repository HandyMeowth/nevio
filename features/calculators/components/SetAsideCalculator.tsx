"use client";

import { useMemo, useState } from "react";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { quickSetAside } from "@/features/calculators/set-aside";
import { calculatorsText } from "@/lib/i18n/calculators";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";

/** Calculated in the browser as the visitor types. Nothing is sent anywhere. */
export function SetAsideCalculator({ locale }: { locale: UiLocale }) {
  const t = calculatorsText[locale].setAside;
  const vatLabels = transactionsText[locale].vat;
  const withholdingLabel = transactionsText[locale].editors.withholding;
  const [income, setIncome] = useState("");
  const [vatTreatment, setVatTreatment] = useState("rate_21");
  const [withholding, setWithholding] = useState("15");
  const [expenses, setExpenses] = useState("");
  const [vatPaid, setVatPaid] = useState("");
  const result = useMemo(
    () => quickSetAside({ income, vatTreatment, withholdingPercent: Number(withholding), expenses, vatPaid }),
    [income, vatTreatment, withholding, expenses, vatPaid],
  );
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  // How the bar splits between VAT and income tax. Without a result it shows an even bar.
  const parts = result.ok ? result.estimate.vatMinor + result.estimate.incomeTaxMinor : 0;
  const share = parts > 0 && result.ok ? Math.round((result.estimate.vatMinor / parts) * 100) : 50;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field id="income" label={t.income} hint={t.incomeHint}>
            <Input id="income" inputMode="decimal" autoComplete="off" value={income} onChange={(event) => setIncome(event.target.value)} aria-describedby={describedBy("income", t.incomeHint)} />
          </Field>
        </div>
        <Field id="vatTreatment" label={t.vat}>
          <Select id="vatTreatment" value={vatTreatment} onChange={(event) => setVatTreatment(event.target.value)}>
            {(["rate_21", "rate_10", "rate_4", "no_vat"] as const).map((value) => (
              <option key={value} value={value}>
                {vatLabels[value]}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="withholding" label={t.withholding}>
          <Select id="withholding" value={withholding} onChange={(event) => setWithholding(event.target.value)}>
            {[15, 7, 0].map((value) => (
              <option key={value} value={value}>
                {withholdingLabel(value)}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="expenses" label={t.expenses} hint={t.expensesHint}>
          <Input id="expenses" inputMode="decimal" autoComplete="off" value={expenses} onChange={(event) => setExpenses(event.target.value)} aria-describedby={describedBy("expenses", t.expensesHint)} />
        </Field>
        <Field id="vatPaid" label={t.vatPaid} hint={t.vatPaidHint}>
          <Input id="vatPaid" inputMode="decimal" autoComplete="off" value={vatPaid} onChange={(event) => setVatPaid(event.target.value)} aria-describedby={describedBy("vatPaid", t.vatPaidHint)} />
        </Field>
      </div>

      <section
        aria-live="polite"
        className="rounded-card border border-line bg-gradient-to-br from-brand-soft/70 via-surface to-surface p-5 shadow-card sm:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-action">{t.result}</p>
        {result.ok ? (
          <>
            <p className="mt-2 text-5xl font-extrabold tracking-tight text-navy tabular-nums sm:text-6xl">{money(result.estimate.totalMinor)}</p>
            <div aria-hidden="true" className="mt-5 flex h-2 overflow-hidden rounded-pill bg-line">
              <span className="bg-brand-action" style={{ width: `${share}%` }} />
              <span className="flex-1 bg-accent" />
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-card border border-line bg-surface p-4">
                <dt className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-brand-action" />
                  {t.vatLabel}
                </dt>
                <dd className="mt-1 text-2xl font-bold tracking-tight text-navy tabular-nums">{money(result.estimate.vatMinor)}</dd>
                <p className="mt-1 text-xs leading-5 text-muted">{t.vatLine(money(result.estimate.vatChargedMinor), money(result.estimate.vatPaidMinor))}</p>
              </div>
              <div className="rounded-card border border-line bg-surface p-4">
                <dt className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
                  {t.taxLabel}
                </dt>
                <dd className="mt-1 text-2xl font-bold tracking-tight text-navy tabular-nums">{money(result.estimate.incomeTaxMinor)}</dd>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {t.taxLine(result.estimate.incomeTaxPercent, money(result.estimate.netMinor), money(result.estimate.withheldMinor))}
                </p>
              </div>
            </dl>
          </>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted">{t.pending}</p>
        )}
      </section>
    </div>
  );
}
