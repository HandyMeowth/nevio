"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteInvoiceAction, type InvoiceDeleteState } from "@/features/invoices/services/actions";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

const idle: InvoiceDeleteState = { status: "idle" };

export function PrintButton({ label }: { label: string }) {
  return (
    <Button type="button" onClick={() => window.print()}>
      {label}
    </Button>
  );
}

export function DeleteInvoiceForm({ locale, invoiceId }: { locale: string; invoiceId: string }) {
  const t = invoicesText[uiLocale(locale)].doc;
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteInvoiceAction, idle);
  return (
    <section className="max-w-2xl space-y-2">
      <h2 className="text-sm font-semibold text-navy">{t.deleteTitle}</h2>
      <p className="text-sm leading-6 text-muted">{t.deleteNote}</p>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.deleteErrors[state.code]}
        </p>
      ) : null}
      {open ? (
        <form action={action}>
          <input type="hidden" name="invoiceId" value={invoiceId} />
          <Button type="submit" variant="destructive" disabled={pending}>
            {t.deleteConfirm}
          </Button>
        </form>
      ) : (
        <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
          {t.deleteTitle}
        </Button>
      )}
    </section>
  );
}
