"use client";

import { useActionState, useMemo, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSupplierDetailsAction, type CategoryState } from "@/features/finance/services/actions";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: CategoryState = { status: "idle", message: "" };

/** The supplier of a business payment, stated by the user for the AEAT record books. */
export function SupplierEditor({
  transactionId,
  supplierTaxId,
  supplierInvoiceNumber,
  locale,
}: {
  transactionId: string;
  supplierTaxId: string | null;
  supplierInvoiceNumber: string | null;
  locale: string;
}) {
  const t = transactionsText[uiLocale(locale)].editors;
  const [rawState, action, pending] = useActionState(updateSupplierDetailsAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 min-w-44 space-y-2 border-t border-line pt-3">
      <input type="hidden" name="transactionId" value={transactionId} />
      <Input name="supplierTaxId" aria-label={t.supplierTaxId} placeholder={t.supplierTaxId} defaultValue={supplierTaxId ?? ""} maxLength={24} autoComplete="off" />
      <Input name="supplierInvoiceNumber" aria-label={t.supplierNumber} placeholder={t.supplierNumber} defaultValue={supplierInvoiceNumber ?? ""} maxLength={40} autoComplete="off" />
      <p className="text-xs leading-5 text-muted">{t.supplierHint}</p>
      {state.message ? (
        <p className={`text-xs leading-5 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full bg-[#16a34a]! text-white! hover:bg-[#15803d]!" disabled={pending}>
        {pending ? t.saving : t.saveSupplier}
      </Button>
    </form>
  );
}
