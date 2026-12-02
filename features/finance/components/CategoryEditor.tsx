"use client";

import { useActionState, useMemo, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { categoryGroups, isAssignableCategory } from "@/features/finance/categories";
import { updateCategoryAction, type CategoryState } from "@/features/finance/services/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: CategoryState = { status: "idle", message: "" };

export function CategoryEditor({
  transactionId,
  category,
  status,
  locale,
}: {
  transactionId: string;
  category: string;
  status: "uncategorized" | "suggested" | "confirmed";
  locale: string;
}) {
  const text = transactionsText[uiLocale(locale)];
  const t = text.editors;
  const [rawState, action, pending] = useActionState(updateCategoryAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();
  const current = isAssignableCategory(category) ? category : "";

  // Called by hand so the chosen category and the checkbox stay put. A form
  // action resets the form when it finishes.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className="min-w-56 space-y-2">
      {status === "suggested" ? <Badge variant="attention">{t.suggested}</Badge> : null}
      {status === "confirmed" ? <Badge variant="positive">{t.confirmed}</Badge> : null}
      <input type="hidden" name="transactionId" value={transactionId} />
      <Select id={`category-${transactionId}`} name="category" aria-label={t.categoryAria} defaultValue={current} required>
        <option value="">{t.chooseCategory}</option>
        {categoryGroups().map((group) => (
          <optgroup key={group.kind} label={text.kinds[group.kind] ?? group.label}>
            {group.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {text.categories[item.id] ?? item.label}
              </option>
            ))}
          </optgroup>
        ))}
      </Select>
      <label className="flex items-start gap-2 text-xs leading-5 text-ink">
        <input type="checkbox" name="applySimilar" value="yes" className="mt-1" />
        {t.applySimilar}
      </label>
      {state.message ? (
        <p className={`text-xs leading-5 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? t.saving : t.saveCategory}
      </Button>
    </form>
  );
}
