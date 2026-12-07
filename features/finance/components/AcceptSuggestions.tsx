"use client";

import { useActionState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { acceptSuggestionsAction, type CategoryState } from "@/features/finance/services/actions";
import type { UiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { suggestionsText } from "@/lib/i18n/suggestions";

const idle: CategoryState = { status: "idle", message: "" };

const green = "bg-[#16a34a]! text-white! hover:bg-[#15803d]!";

/** Accepts one proposal, or all of them when no movement is given. The server works the proposals out again. */
export function AcceptSuggestions({ locale, transactionId, count }: { locale: UiLocale; transactionId?: string; count?: number }) {
  const t = suggestionsText[locale];
  const [rawState, action, pending] = useActionState(acceptSuggestionsAction, idle);
  const state = useMemo(() => translateState(rawState, locale), [rawState, locale]);
  const all = transactionId === undefined;
  return (
    <form action={action} className={all ? "space-y-2" : "flex items-center gap-2"}>
      {all ? <input type="hidden" name="scope" value="all" /> : <input type="hidden" name="transactionId" value={transactionId} />}
      <Button type="submit" disabled={pending} className={`${green} ${all ? "w-full sm:w-auto" : "min-h-8! px-3! py-1! text-xs!"}`}>
        {pending ? t.accepting : all ? t.acceptAll(count ?? 0) : t.accept}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-xs text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
