"use client";

import { useActionState, useMemo, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { markAccountScopeAction, type CategoryState } from "@/features/finance/services/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: CategoryState = { status: "idle", message: "" };

function ScopeForm({
  accountId,
  scope,
  label,
  savingLabel,
  locale,
}: {
  accountId: string;
  scope: "business" | "personal";
  label: string;
  savingLabel: string;
  locale: string;
}) {
  const [rawState, action, pending] = useActionState(markAccountScopeAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <input type="hidden" name="accountId" value={accountId} />
      <input type="hidden" name="activityScope" value={scope} />
      <Button type="submit" className="w-full bg-sage text-white hover:bg-sage-ink sm:w-auto" disabled={pending}>
        {pending ? savingLabel : label}
      </Button>
      {state.message ? (
        <p className={`text-sm leading-6 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function AccountScopeActions({ accountId, accountName, locale }: { accountId: string; accountName: string; locale: string }) {
  const t = transactionsText[uiLocale(locale)].editors;
  return (
    <div className="space-y-3 rounded-card border border-line bg-surface p-5">
      <h3 className="text-lg font-semibold text-navy">{accountName}</h3>
      <ScopeForm accountId={accountId} scope="business" label={t.markBusiness} savingLabel={t.saving} locale={locale} />
      <ScopeForm accountId={accountId} scope="personal" label={t.markPersonal} savingLabel={t.saving} locale={locale} />
    </div>
  );
}
