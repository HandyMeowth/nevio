"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { markAccountScopeAction, type CategoryState } from "@/features/finance/services/actions";

const idle: CategoryState = { status: "idle", message: "" };

function ScopeForm({
  accountId,
  scope,
  label,
}: {
  accountId: string;
  scope: "business" | "personal";
  label: string;
}) {
  const [state, action, pending] = useActionState(markAccountScopeAction, idle);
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
        {pending ? "Saving…" : label}
      </Button>
      {state.message ? (
        <p className={`text-sm leading-6 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function AccountScopeActions({ accountId, accountName }: { accountId: string; accountName: string }) {
  return (
    <div className="space-y-3 rounded-card border border-line bg-surface p-5">
      <h3 className="text-lg font-semibold text-navy">{accountName}</h3>
      <ScopeForm accountId={accountId} scope="business" label="Mark all unreviewed movements of this account as business" />
      <ScopeForm accountId={accountId} scope="personal" label="Mark all unreviewed movements of this account as personal" />
    </div>
  );
}
