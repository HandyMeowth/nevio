"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { categoryGroups, isAssignableCategory } from "@/features/finance/categories";
import { updateCategoryAction, type CategoryState } from "@/features/finance/services/actions";

const idle: CategoryState = { status: "idle", message: "" };

export function CategoryEditor({
  transactionId,
  category,
  status,
}: {
  transactionId: string;
  category: string;
  status: "uncategorized" | "suggested" | "confirmed";
}) {
  const [state, action, pending] = useActionState(updateCategoryAction, idle);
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
      {status === "suggested" ? <Badge variant="attention">Suggested</Badge> : null}
      {status === "confirmed" ? <Badge variant="positive">Confirmed</Badge> : null}
      <input type="hidden" name="transactionId" value={transactionId} />
      <Select id={`category-${transactionId}`} name="category" aria-label="Transaction category" defaultValue={current} required>
        <option value="">Choose a category</option>
        {categoryGroups().map((group) => (
          <optgroup key={group.kind} label={group.label}>
            {group.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </optgroup>
        ))}
      </Select>
      <label className="flex items-start gap-2 text-xs leading-5 text-ink">
        <input type="checkbox" name="applySimilar" value="yes" className="mt-1" />
        Apply to similar transactions and future imports
      </label>
      {state.message ? (
        <p className={`text-xs leading-5 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving…" : "Save category"}
      </Button>
    </form>
  );
}
