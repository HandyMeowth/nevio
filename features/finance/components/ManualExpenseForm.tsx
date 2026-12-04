"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { categories, categoryKind } from "@/features/finance/categories";
import { vatTreatments } from "@/features/finance/invoice-amounts";
import { addManualExpenseAction, type ManualExpenseState } from "@/features/finance/services/actions";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: ManualExpenseState = { status: "idle", message: "" };

/** An expense with no bank line behind it: the contribution, a receipt, a bill paid in cash. */
export function ManualExpenseForm({ locale, today }: { locale: UiLocale; today: string }) {
  const all = transactionsText[locale];
  const t = all.manual;
  const [state, action, pending] = useActionState(addManualExpenseAction, idle);
  const errorOf = (field: keyof typeof t.errors) => (state.status === "error" && state.field === field ? t.errors[field] : undefined);

  return (
    <Card className="p-5">
      <h2 className="text-xl font-semibold text-navy">{t.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      <form action={action} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field id="bookingDate" label={t.date} error={errorOf("date")}>
          <Input id="bookingDate" name="bookingDate" type="date" defaultValue={today} min="2026-01-01" max="2026-12-31" required />
        </Field>
        <Field id="description" label={t.description} hint={t.descriptionHint} error={errorOf("description")}>
          <Input id="description" name="description" maxLength={200} autoComplete="off" required />
        </Field>
        <Field id="amount" label={t.amount} hint={t.amountHint} error={errorOf("amount")}>
          <Input id="amount" name="amount" inputMode="decimal" placeholder="181,50" required />
        </Field>
        <Field id="category" label={t.category} error={errorOf("category")}>
          <Select id="category" name="category" defaultValue="" required>
            <option value="">{t.chooseCategory}</option>
            {categories
              .filter((category) => categoryKind(category.id) === "expense" || category.id === "social_contribution")
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {all.categories[category.id] ?? category.label}
                </option>
              ))}
          </Select>
        </Field>
        <Field id="vatTreatment" label={t.vat} error={errorOf("vat")}>
          <Select id="vatTreatment" name="vatTreatment" defaultValue="" required>
            <option value="">{t.chooseVat}</option>
            {vatTreatments.map((treatment) => (
              <option key={treatment} value={treatment}>
                {all.vat[treatment]}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex items-end">
          <Button type="submit" disabled={pending}>
            {pending ? t.saving : t.submit}
          </Button>
        </div>
      </form>
      {state.status === "success" ? (
        <p className="mt-4 text-sm leading-6 text-sage-ink" role="status">
          {t.saved}
        </p>
      ) : null}
      {state.status === "error" && !state.field ? (
        <p className="mt-4 text-sm leading-6 text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </Card>
  );
}
