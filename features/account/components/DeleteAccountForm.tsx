"use client";

import { useActionState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestDeletionAction, type DeletionFormState } from "@/features/account/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { settingsText } from "@/lib/i18n/settings";

const idle: DeletionFormState = { status: "idle", message: "" };

export function DeleteAccountForm({ requested, locale }: { requested: boolean; locale: string }) {
  const t = settingsText[uiLocale(locale)].remove;
  const [rawState, action, pending] = useActionState(requestDeletionAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);

  if (requested) {
    return <p className="text-sm leading-6 text-ink">{t.already}</p>;
  }

  return (
    <form action={action} className="max-w-md space-y-4">
      {state.message ? (
        <p className={`text-sm leading-6 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Field id="delete-password" label={t.password} hint={t.passwordHint}>
        <Input id="delete-password" name="password" type="password" autoComplete="current-password" required maxLength={72} />
      </Field>
      <Button type="submit" variant="destructive" className="w-full sm:w-auto" disabled={pending}>
        {pending ? t.checking : t.submit}
      </Button>
    </form>
  );
}
