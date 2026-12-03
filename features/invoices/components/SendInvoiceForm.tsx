"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendInvoiceEmailAction, type InvoiceEmailState } from "@/features/invoices/services/actions";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

const idle: InvoiceEmailState = { status: "idle" };

export function SendInvoiceForm({ locale, invoiceId, lastRecipient, sent }: { locale: string; invoiceId: string; lastRecipient: string; sent: readonly string[] }) {
  const t = invoicesText[uiLocale(locale)].email;
  const [state, action, pending] = useActionState(sendInvoiceEmailAction, idle);
  return (
    <section className="max-w-2xl space-y-3">
      <h2 className="text-lg font-semibold text-navy">{t.title}</h2>
      <p className="text-sm leading-6 text-muted">{t.intro}</p>
      {sent.length > 0 ? (
        <ul className="space-y-1 text-sm leading-6 text-sage-ink">
          {sent.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
      <form action={action} className="space-y-4">
        <input type="hidden" name="invoiceId" value={invoiceId} />
        <Field id="recipient" label={t.recipient}>
          <Input id="recipient" name="recipient" type="email" defaultValue={lastRecipient} required maxLength={254} autoComplete="off" />
        </Field>
        <Field id="message" label={t.message} hint={t.messageHint}>
          <Textarea id="message" name="message" rows={3} maxLength={500} aria-describedby={describedBy("message", t.messageHint)} />
        </Field>
        {state.status === "error" ? (
          <p className="text-sm text-danger" role="alert">
            {t.errors[state.code]}
          </p>
        ) : null}
        {state.status === "sent" ? (
          <p className="text-sm text-sage-ink" role="status">
            {t.done}
          </p>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? t.sending : t.send}
        </Button>
      </form>
    </section>
  );
}
