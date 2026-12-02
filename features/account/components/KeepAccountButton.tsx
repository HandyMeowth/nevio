"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { cancelDeletionAction, type DeletionFormState } from "@/features/account/actions";

const idle: DeletionFormState = { status: "idle", message: "" };

export function KeepAccountButton() {
  const [state, action, pending] = useActionState(cancelDeletionAction, idle);

  return (
    <form action={action} className="mt-3 flex flex-col items-start gap-2">
      {state.message ? (
        <p className={`text-sm ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Keep my account"}
      </Button>
    </form>
  );
}
