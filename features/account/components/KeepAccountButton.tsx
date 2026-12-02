"use client";

import { useActionState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { cancelDeletionAction, type DeletionFormState } from "@/features/account/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";

const idle: DeletionFormState = { status: "idle", message: "" };

export function KeepAccountButton({
  label = "Keep my account",
  savingLabel = "Saving…",
  locale = "en",
}: {
  label?: string;
  savingLabel?: string;
  locale?: string;
}) {
  const [rawState, action, pending] = useActionState(cancelDeletionAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);

  return (
    <form action={action} className="mt-3 flex flex-col items-start gap-2">
      {state.message ? (
        <p className={`text-sm ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? savingLabel : label}
      </Button>
    </form>
  );
}
