"use client";

import { useActionState, useId } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { subscribeNewsletterAction, type SubscribeState } from "@/features/news/actions";
import { communities } from "@/features/taxes/communities";
import { isNewsletterCity, newsletterStartYears, type NewsletterEdition } from "@/features/news/token";
import type { UiLocale } from "@/lib/i18n/locale";
import { cityNewsText, newsText } from "@/lib/i18n/news";

const idle: SubscribeState = { status: "idle" };

/** The weekly newsletter sign-up: email, explicit consent, then a confirmation link by email. */
export function NewsletterForm({
  locale,
  subscribed = false,
  defaultEmail,
  profile = false,
  source = "",
  edition = "fiscal",
}: {
  locale: UiLocale;
  subscribed?: boolean;
  defaultEmail?: string;
  /** The dedicated page asks for a community and a registration year. Other pages leave them out. */
  profile?: boolean;
  /** utm_source from the arrival URL. Empty means a direct visit. */
  source?: string;
  edition?: NewsletterEdition;
}) {
  const city = isNewsletterCity(edition);
  const t = city ? cityNewsText[edition] : newsText[locale];
  const emailId = useId();
  const regionId = useId();
  const yearId = useId();
  const fiscal = newsText[locale];
  const startYearLabel = { "this-year": fiscal.startYearThis, "last-year": fiscal.startYearLast, earlier: fiscal.startYearEarlier } as const;
  const fieldClass = "min-h-11 w-full rounded-control border border-white/20 bg-white px-4 text-sm text-navy";
  const [state, action, pending] = useActionState(subscribeNewsletterAction, idle);
  const dedicated = profile || city;
  const showProfile = profile && !city;
  const message =
    state.status === "sent" ? t.sent : state.status === "invalid" ? t.invalid : state.status === "consent" ? t.consentMissing : state.status === "unavailable" ? t.unavailable : state.status === "failed" ? t.failed : null;
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white shadow-card sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-action/40 blur-3xl" />
      <div className="relative">
        {dedicated ? null : (
          <>
            <p className="flex items-center gap-2 text-sm font-medium text-white/70">
              <Mail aria-hidden="true" className="h-4 w-4" />
              {t.formTitle}
            </p>
            <p className="mt-2 max-w-xl text-lg leading-7">{t.formBody}</p>
          </>
        )}
        {subscribed ? (
          <p role="status" className="mt-5 flex items-start gap-2 rounded-control bg-white/10 px-4 py-3 text-sm leading-6 ring-1 ring-white/15">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#4ade80]" />
            {t.confirmed}
          </p>
        ) : state.status === "sent" ? (
          <p role="status" className="mt-5 rounded-control bg-white/10 px-4 py-3 text-sm leading-6 ring-1 ring-white/15">
            {message}
          </p>
        ) : (
          <form action={action} className={dedicated ? "space-y-3" : "mt-5 space-y-3"}>
            <input type="hidden" name="locale" value={city ? "en" : locale} />
            <input type="hidden" name="source" value={source} />
            <input type="hidden" name="edition" value={edition} />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            {showProfile ? (
              <>
                <div>
                  <label htmlFor={regionId} className="text-sm font-medium text-white/80">
                    {fiscal.regionLabel}
                  </label>
                  <select id={regionId} name="region" defaultValue="" className={`${fieldClass} mt-1`}>
                    <option value="">{fiscal.regionUnset}</option>
                    {communities.map((community) => (
                      <option key={community.id} value={community.id}>
                        {community.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={yearId} className="text-sm font-medium text-white/80">
                    {fiscal.startYearLabel}
                  </label>
                  <select id={yearId} name="startYear" defaultValue="" className={`${fieldClass} mt-1`}>
                    <option value="">{fiscal.startYearUnset}</option>
                    {newsletterStartYears.map((year) => (
                      <option key={year} value={year}>
                        {startYearLabel[year]}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : null}
            <div className={dedicated ? "" : "flex flex-col gap-2 sm:flex-row"}>
              <label className="sr-only" htmlFor={emailId}>
                {t.email}
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                required
                autoComplete="email"
                defaultValue={defaultEmail}
                placeholder={t.email}
                className={dedicated ? fieldClass : "min-h-11 flex-1 rounded-control border border-white/20 bg-white px-4 text-sm text-navy placeholder:text-muted"}
              />
              {dedicated ? null : (
                <button type="submit" disabled={pending} className="min-h-11 rounded-control bg-[#16a34a] px-5 text-sm font-semibold text-white shadow-card hover:bg-[#15803d] disabled:opacity-60">
                  {pending ? t.sending : t.submit}
                </button>
              )}
            </div>
            <label className="flex items-start gap-2 text-xs leading-5 text-white/75">
              <input type="checkbox" name="consent" value="yes" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#16a34a]" />
              <span>{t.consent}</span>
            </label>
            {dedicated ? (
              <button type="submit" disabled={pending} className="min-h-12 w-full rounded-control bg-[#16a34a] px-5 text-base font-semibold text-white shadow-[0_6px_16px_rgba(22,163,74,0.35)] hover:bg-[#15803d] disabled:opacity-60">
                {pending ? t.sending : t.submit}
              </button>
            ) : null}
            {message ? (
              <p role="alert" className="text-sm text-[#fca5a5]">
                {message}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
