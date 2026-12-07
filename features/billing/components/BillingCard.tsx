"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FounderOffer } from "@/features/billing/components/FounderOffer";
import type { FounderPlaces } from "@/features/billing/founder";
import { openPortalAction, startCheckoutAction, type BillingState } from "@/features/billing/services/actions";
import { billingText } from "@/lib/i18n/billing";
import { uiLocale } from "@/lib/i18n/locale";

const idle: BillingState = { status: "idle" };

function CheckoutButton({ locale, interval, label }: { locale: string; interval: "month" | "year"; label: string }) {
  const t = billingText[uiLocale(locale)].settings;
  const [state, action, pending] = useActionState(startCheckoutAction, idle);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="interval" value={interval} />
      <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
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
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {manage ? (
                <ManageButton locale={locale} />
              ) : (
                <>
                  <CheckoutButton locale={locale} interval="month" label={t.subscribeMonthly} />
                  <CheckoutButton locale={locale} interval="year" label={t.subscribeYearly} />
                </>
              )}
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
