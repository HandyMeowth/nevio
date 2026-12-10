"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createClientAction, deleteClientAction, saveIssuerAction, type PartyState } from "@/features/invoices/services/actions";
import type { Issuer } from "@/features/invoices/services/store";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

const idle: PartyState = { status: "idle" };

function Status({ state, locale }: { state: PartyState; locale: string }) {
  const t = invoicesText[uiLocale(locale)];
  if (state.status === "error") {
    return (
      <p className="text-sm text-danger" role="alert">
        {t.partyErrors[state.code]}
      </p>
    );
  }
  if (state.status === "saved") {
    return (
      <>
        <p className="text-sm text-sage-ink" role="status">
          {t.saved}
        </p>
        {state.vies ? (
          <p className={`text-sm ${state.vies === "invalid" ? "text-danger" : "text-muted"}`} role={state.vies === "invalid" ? "alert" : "status"}>
            {t.vies[state.vies]}
          </p>
        ) : null}
      </>
    );
  }
  return null;
}

export function IssuerForm({ locale, issuer }: { locale: string; issuer: Issuer | null }) {
  const t = invoicesText[uiLocale(locale)];
  const [state, action, pending] = useActionState(saveIssuerAction, idle);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field id="issuer-legalName" label={t.fields.legalName}>
        <Input id="issuer-legalName" name="legalName" defaultValue={issuer?.legalName ?? ""} required maxLength={120} autoComplete="name" />
      </Field>
      <Field id="issuer-taxId" label={t.fields.taxId} hint={t.hints.taxIdIssuer}>
        <Input id="issuer-taxId" name="taxId" defaultValue={issuer?.taxId ?? ""} required maxLength={12} autoComplete="off" spellCheck={false} aria-describedby={describedBy("issuer-taxId", t.hints.taxIdIssuer)} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="issuer-address" label={t.fields.address}>
          <Input id="issuer-address" name="address" defaultValue={issuer?.address ?? ""} required maxLength={160} autoComplete="street-address" />
        </Field>
      </div>
      <Field id="issuer-postalCode" label={t.fields.postalCode}>
        <Input id="issuer-postalCode" name="postalCode" defaultValue={issuer?.postalCode ?? ""} required maxLength={10} autoComplete="postal-code" />
      </Field>
      <Field id="issuer-city" label={t.fields.city}>
        <Input id="issuer-city" name="city" defaultValue={issuer?.city ?? ""} required maxLength={80} autoComplete="address-level2" />
      </Field>
      <div className="sm:col-span-2">
        <Field id="issuer-paymentNote" label={t.fields.paymentNote} hint={t.hints.paymentNote}>
          <Input id="issuer-paymentNote" name="paymentNote" defaultValue={issuer?.paymentNote ?? ""} maxLength={300} autoComplete="off" aria-describedby={describedBy("issuer-paymentNote", t.hints.paymentNote)} />
        </Field>
      </div>
      <div className="space-y-3 sm:col-span-2">
        <Status state={state} locale={locale} />
        <Button type="submit" disabled={pending}>
          {pending ? t.saving : t.save}
        </Button>
      </div>
    </form>
  );
}

export function ClientForm({ locale }: { locale: string }) {
  const t = invoicesText[uiLocale(locale)];
  const [state, action, pending] = useActionState(createClientAction, idle);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field id="client-legalName" label={t.fields.legalName}>
        <Input id="client-legalName" name="legalName" required maxLength={120} autoComplete="off" />
      </Field>
      <Field id="client-taxId" label={t.fields.taxId} hint={t.hints.taxIdClient}>
        <Input id="client-taxId" name="taxId" required maxLength={20} autoComplete="off" spellCheck={false} aria-describedby={describedBy("client-taxId", t.hints.taxIdClient)} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="client-address" label={t.fields.address}>
          <Input id="client-address" name="address" required maxLength={160} autoComplete="off" />
        </Field>
      </div>
      <Field id="client-postalCode" label={t.fields.postalCode}>
        <Input id="client-postalCode" name="postalCode" required maxLength={10} autoComplete="off" />
      </Field>
      <Field id="client-city" label={t.fields.city}>
        <Input id="client-city" name="city" required maxLength={80} autoComplete="off" />
      </Field>
      <Field id="client-country" label={t.fields.country} hint={t.hints.country}>
        <Input id="client-country" name="country" defaultValue="ES" required maxLength={2} autoComplete="off" aria-describedby={describedBy("client-country", t.hints.country)} />
      </Field>
      <div className="space-y-3 sm:col-span-2">
        <Status state={state} locale={locale} />
        <Button type="submit" disabled={pending}>
          {pending ? t.saving : t.addClient}
        </Button>
      </div>
    </form>
  );
}

export function DeleteClientButton({ locale, clientId }: { locale: string; clientId: string }) {
  const t = invoicesText[uiLocale(locale)];
  const [state, action, pending] = useActionState(deleteClientAction, idle);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="clientId" value={clientId} />
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? t.saving : t.delete}
      </Button>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.partyErrors[state.code]}
        </p>
      ) : null}
    </form>
  );
}
