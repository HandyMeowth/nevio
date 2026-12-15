"use client";

import { useActionState, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FounderOffer } from "@/features/billing/components/FounderOffer";
import type { FounderPlaces } from "@/features/billing/founder";
import { openPortalAction, startCheckoutAction, type BillingState } from "@/features/billing/services/actions";
import { billingText } from "@/lib/i18n/billing";
import { uiLocale } from "@/lib/i18n/locale";

const idle: BillingState = { status: "idle" };

function CheckoutForm({ locale }: { locale: string }) {
  const t = billingText[uiLocale(locale)].settings;
  const [state, action, pending] = useActionState(startCheckoutAction, idle);
  const [chosen, setChosen] = useState<"month" | "year" | null>(null);
  const readerError = state.status === "error" && state.code === "reader" ? t.errors.reader : undefined;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    setChosen(submitter instanceof HTMLButtonElement && submitter.value === "year" ? "year" : "month");
  }

  return (
    <form action={action} onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" name="interval" value="month" className="w-full sm:w-auto" disabled={pending}>
          {pending && chosen === "month" ? t.working : t.subscribeMonthly}
        </Button>
        <Button type="submit" name="interval" value="year" className="w-full sm:w-auto" disabled={pending}>
          {pending && chosen === "year" ? t.working : t.subscribeYearly}
        </Button>
      </div>
      <Field id="reader-code" label={t.code} error={readerError}>
        <Input
          id="reader-code"
          name="code"
          autoComplete="off"
          spellCheck={false}
          maxLength={40}
          aria-invalid={Boolean(readerError)}
          aria-describedby={describedBy("reader-code", undefined, readerError)}
          className="sm:max-w-xs"
        />
      </Field>
      {state.status === "error" && state.code !== "reader" ? (
        <p className="text-sm text-danger" role="alert">
          {t.errors[state.code]}
        </p>
      ) : null}
    </form>
  );
}

function ManageButton({ locale }: { locale: string }) {
  const t = billingText[uiLocale(locale)].settings;
  const [state, action, pending] = useActionState(openPortalAction, idle);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="portal" value="1" />
      <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
        {pending ? t.working : t.manage}
      </Button>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.errors[state.code]}
        </p>
      ) : null}
    </form>
  );
}

export function BillingCard({
  locale,
  plan,
  renewal,
  ending,
  manage,
  failed,
  monthly,
  yearly,
  founder = null,
}: {
  locale: string;
  plan: "free" | "paid";
  renewal: string | null;
  ending: boolean;
  manage: boolean;
  failed: boolean;
  monthly: string;
  yearly: string;
  /** Places left in the Fundador offer, shown above the subscribe buttons. */
  founder?: FounderPlaces | null;
}) {
  const t = billingText[uiLocale(locale)].settings;
  return (
    <section className="mb-8" aria-labelledby="billing-heading">
      <Card className="p-5">
        <h2 id="billing-heading" className="text-2xl font-semibold text-navy">
          {t.title}
        </h2>
        {failed ? (
          <p className="mt-3 text-sm leading-6 text-danger" role="alert">
            {t.loadFailed}
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-ink">{t.current(plan === "paid" ? t.paid : t.free)}</p>
            {renewal ? <p className="mt-1 text-sm leading-6 text-ink">{ending ? t.ends(renewal) : t.renews(renewal)}</p> : null}
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{t.note(monthly, yearly)}</p>
            {!manage && founder ? (
              <div className="mt-4">
                <FounderOffer locale={uiLocale(locale)} places={founder} />
              </div>
            ) : null}
            <div className="mt-5">
              {manage ? <ManageButton locale={locale} /> : <CheckoutForm locale={locale} />}
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
