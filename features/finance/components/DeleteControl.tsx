"use client";

import { useActionState, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteImportAction, deleteRuleAction, deleteTransactionAction } from "@/features/finance/services/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

const idle = { status: "idle" as const, message: "" };

export function DeleteControl({
  kind,
  id,
  label,
  confirm,
  locale = "en",
}: {
  kind: "transaction" | "import" | "rule";
  id: string;
  label: string;
  confirm: string;
  locale?: string;
}) {
  const t = transactionsText[uiLocale(locale)].editors;
  const action = kind === "transaction" ? deleteTransactionAction : kind === "import" ? deleteImportAction : deleteRuleAction;
  const field = kind === "transaction" ? "transactionId" : kind === "import" ? "importId" : "ruleId";
  const [open, setOpen] = useState(false);
  const [rawState, formAction, pending] = useActionState(action, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        {label}
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex min-w-52 flex-col items-start gap-2">
      <input type="hidden" name={field} value={id} />
      <p className="text-sm leading-6 text-ink">{confirm}</p>
      {state.message ? (
        <p className={`text-sm ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? t.deleting : label}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
          {t.cancel}
        </Button>
      </div>
    </form>
  );
}
