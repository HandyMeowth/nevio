"use client";

import { useActionState, useMemo, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { activityScopes, type ActivityScope } from "@/features/finance/schema";
import { updateActivityScopeAction, type CategoryState } from "@/features/finance/services/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: CategoryState = { status: "idle", message: "" };

function badgeVariant(scope: ActivityScope): "attention" | "positive" | "brand" {
  if (scope === "business") {
    return "positive";
  }
  if (scope === "personal") {
    return "brand";
  }
  return "attention";
}

export function ActivityScopeEditor({
  transactionId,
  activityScope,
  locale,
}: {
  transactionId: string;
  activityScope: ActivityScope;
  locale: string;
}) {
  const text = transactionsText[uiLocale(locale)];
  const t = text.editors;
  const [rawState, action, pending] = useActionState(updateActivityScopeAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();

  // Called by hand so the chosen value stays put. A form action resets the form when it finishes.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className="min-w-44 space-y-2">
      <Badge variant={badgeVariant(activityScope)}>{text.scopes[activityScope]}</Badge>
      <input type="hidden" name="transactionId" value={transactionId} />
      <Select
        id={`activity-${transactionId}`}
        name="activityScope"
        aria-label={t.scopeAria}
        defaultValue={activityScope}
      >
        {activityScopes.map((scope) => (
          <option key={scope} value={scope}>
            {text.scopes[scope]}
          </option>
        ))}
      </Select>
      {state.message ? (
        <p className={`text-xs leading-5 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full bg-sage text-white hover:bg-sage-ink" disabled={pending}>
        {pending ? t.saving : t.saveActivity}
      </Button>
    </form>
  );
}
