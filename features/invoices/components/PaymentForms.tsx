"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { linkPaymentsAction, type PaymentState } from "@/features/invoices/services/actions";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

const idle: PaymentState = { status: "idle" };

/**
 * One button that sends pairs "invoice:movement" to link, or "invoice:" to remove a link.
 * `variant` is primary for a confirmation and secondary for removing.
 */
export function PaymentButton({ locale, pairs, label, variant = "primary" }: { locale: string; pairs: readonly string[]; label: string; variant?: "primary" | "secondary" }) {
  const t = invoicesText[uiLocale(locale)].payments;
  const [state, action, pending] = useActionState(linkPaymentsAction, idle);
  return (
    <form action={action} className="space-y-1">
      {pairs.map((pair) => (
        <input key={pair} type="hidden" name="pair" value={pair} />
      ))}
      <Button type="submit" variant={variant} disabled={pending}>
        {pending ? t.working : label}
      </Button>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.errors[state.code]}
        </p>
      ) : null}
    </form>
  );
}
