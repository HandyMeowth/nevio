"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestDeletionAction, type DeletionFormState } from "@/features/account/actions";

const idle: DeletionFormState = { status: "idle", message: "" };

export function DeleteAccountForm({ requested }: { requested: boolean }) {
  const [state, action, pending] = useActionState(requestDeletionAction, idle);

  if (requested) {
    return <p className="text-sm leading-6 text-ink">A deletion request is already in progress. Use Keep my account in the banner to cancel it.</p>;
  }

  return (
    <form action={action} className="max-w-md space-y-4">
      {state.message ? (
        <p className={`text-sm leading-6 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Field id="delete-password" label="Password" hint="This confirms the request. Nothing is erased today.">
        <Input id="delete-password" name="password" type="password" autoComplete="current-password" required maxLength={72} />
      </Field>
      <Button type="submit" variant="destructive" className="w-full sm:w-auto" disabled={pending}>
        {pending ? "Checking…" : "Delete my account"}
      </Button>
    </form>
  );
}
