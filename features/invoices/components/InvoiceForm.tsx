"use client";

import { useActionState, useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Button, buttonClassName } from "@/components/ui/button";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { computeInvoice, maxInvoiceLines } from "@/features/invoices/amounts";
import { issueInvoiceAction, type InvoiceFormState } from "@/features/invoices/services/actions";
import { formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: InvoiceFormState = { status: "idle" };

type Row = { key: number; description: string; quantity: string; unitPrice: string; vatTreatment: string };

export function InvoiceForm({ locale, today, clients }: { locale: string; today: string; clients: readonly { id: string; label: string }[] }) {
  const language = uiLocale(locale);
  const t = invoicesText[language];
  const f = t.form;
  const vatLabels = transactionsText[language].vat;
  const withholdingLabel = transactionsText[language].editors.withholding;
  const [rows, setRows] = useState<Row[]>([{ key: 1, description: "", quantity: "1", unitPrice: "", vatTreatment: "rate_21" }]);
  const [nextKey, setNextKey] = useState(2);
  const [withholding, setWithholding] = useState("15");
  const [state, action, pending] = useActionState(issueInvoiceAction, idle);
  const [, startTransition] = useTransition();
  const money = (minor: number) => formatMoney(minor, "EUR", language);

  // The same function the server uses, so the preview shows what will be issued.
  const preview = useMemo(() => {
    const filled = rows.filter((row) => row.description.trim() !== "" || row.unitPrice.trim() !== "");
    return computeInvoice({ lines: filled, withholdingPercent: Number(withholding) });
  }, [rows, withholding]);

  function change(key: number, field: "description" | "quantity" | "unitPrice" | "vatTreatment", value: string) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  }

  // Called by hand so the lines stay in the form when the server refuses something.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  const errorText =
    state.status === "error" ? (state.line ? f.lineError(state.line, f.errors[state.code]) : f.errors[state.code]) : null;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="clientId" label={f.client}>
          <Select id="clientId" name="clientId" defaultValue="" required>
            <option value="" disabled>
              {f.chooseClient}
            </option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="issueDate" label={f.issueDate} hint={f.dateHint}>
          <Input id="issueDate" name="issueDate" type="date" defaultValue={today} min="2026-01-01" max="2026-12-31" required aria-describedby={describedBy("issueDate", f.dateHint)} />
        </Field>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold text-navy">{f.linesTitle}</legend>
        {rows.map((row, index) => (
          <div key={row.key} className="grid gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_6rem_9rem_8rem_auto] lg:items-end">
            <label className="block text-sm font-medium text-navy" htmlFor={`description-${row.key}`}>
              {f.description} {index + 1}
              <Input id={`description-${row.key}`} name="description" value={row.description} onChange={(event) => change(row.key, "description", event.target.value)} maxLength={200} autoComplete="off" className="mt-2" />
            </label>
            <label className="block text-sm font-medium text-navy" htmlFor={`quantity-${row.key}`}>
              {f.quantity}
              <Input id={`quantity-${row.key}`} name="quantity" inputMode="decimal" value={row.quantity} onChange={(event) => change(row.key, "quantity", event.target.value)} autoComplete="off" className="mt-2" />
            </label>
            <label className="block text-sm font-medium text-navy" htmlFor={`unitPrice-${row.key}`}>
              {f.unitPrice}
              <Input id={`unitPrice-${row.key}`} name="unitPrice" inputMode="decimal" value={row.unitPrice} onChange={(event) => change(row.key, "unitPrice", event.target.value)} autoComplete="off" className="mt-2" />
            </label>
            <label className="block text-sm font-medium text-navy" htmlFor={`vatTreatment-${row.key}`}>
              {f.vat}
              <Select id={`vatTreatment-${row.key}`} name="vatTreatment" value={row.vatTreatment} onChange={(event) => change(row.key, "vatTreatment", event.target.value)} className="mt-2">
                {(["rate_21", "rate_10", "rate_4", "no_vat"] as const).map((value) => (
                  <option key={value} value={value}>
                    {vatLabels[value]}
                  </option>
                ))}
              </Select>
            </label>
            {rows.length > 1 ? (
              <Button type="button" variant="secondary" onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}>
                {f.removeLine}
              </Button>
            ) : (
              <span />
            )}
          </div>
        ))}
        {rows.length < maxInvoiceLines ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setRows((current) => [...current, { key: nextKey, description: "", quantity: "1", unitPrice: "", vatTreatment: current[current.length - 1]?.vatTreatment ?? "rate_21" }]);
              setNextKey((value) => value + 1);
            }}
          >
            {f.addLine}
          </Button>
        ) : null}
      </fieldset>

      <div className="max-w-sm">
        <Field id="withholdingPercent" label={f.withholding}>
          <Select id="withholdingPercent" name="withholdingPercent" value={withholding} onChange={(event) => setWithholding(event.target.value)}>
            {[15, 7, 0].map((value) => (
              <option key={value} value={value}>
                {withholdingLabel(value)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field id="legalNote" label={f.legalNote} hint={f.legalNoteHint}>
        <Input id="legalNote" name="legalNote" maxLength={300} autoComplete="off" aria-describedby={describedBy("legalNote", f.legalNoteHint)} />
      </Field>

      <section aria-live="polite" className="max-w-md rounded-card border border-line bg-brand-soft/40 p-5">
        <h2 className="text-lg font-semibold text-navy">{f.preview}</h2>
        {preview.ok ? (
          <dl className="mt-3 space-y-1 text-sm leading-6 text-ink">
            <div className="flex justify-between gap-4">
              <dt>{t.doc.base}</dt>
              <dd className="tabular-nums">{money(preview.totals.baseMinor)}</dd>
            </div>
            {preview.totals.vat.map((group) => (
              <div key={group.treatment} className="flex justify-between gap-4">
                <dt>{group.treatment === "no_vat" ? t.doc.noVatOn(money(group.baseMinor)) : t.doc.vatOn(group.percent, money(group.baseMinor))}</dt>
                <dd className="tabular-nums">{money(group.vatMinor)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 font-semibold text-navy">
              <dt>{t.doc.total}</dt>
              <dd className="tabular-nums">{money(preview.totals.totalMinor)}</dd>
            </div>
            {preview.totals.withholdingPercent > 0 ? (
              <div className="flex justify-between gap-4">
                <dt>{t.doc.withholding(preview.totals.withholdingPercent)}</dt>
                <dd className="tabular-nums">−{money(preview.totals.withholdingMinor)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-bold text-navy">
              <dt>{t.doc.payable}</dt>
              <dd className="tabular-nums">{money(preview.totals.payableMinor)}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted">{f.previewPending}</p>
        )}
      </section>

      {errorText ? (
        <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {errorText}
        </p>
      ) : null}
      <p className="text-sm leading-6 text-muted">{f.warning}</p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? f.issuing : f.issue}
        </Button>
        <Link href="/invoices" className={buttonClassName("secondary")}>
          {f.back}
        </Link>
      </div>
    </form>
  );
}
