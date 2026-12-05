import Link from "next/link";
import { Briefcase, Clock, Coins, Globe2, Languages, Pencil } from "lucide-react";
import type { AccountSnapshot } from "@/features/profile/account";
import { buttonClassName } from "@/components/ui/button";
import { overviewText } from "@/lib/i18n/overview";
import { currencyLabel, timezoneLabel } from "@/lib/i18n/names";
import type { UiLocale } from "@/lib/i18n/locale";
import { profileCardText } from "@/lib/i18n/profile-card";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Who the account is, at the top of Settings, the same in the app and the demo. The demo has no
 * edit pages, so it passes no links.
 */
export function ProfileCard({ snapshot, locale, links }: { snapshot: AccountSnapshot; locale: UiLocale; links?: { profile: string; professional: string } }) {
  const t = profileCardText[locale];
  const o = overviewText[locale];
  const salaried = Boolean(snapshot.employment);
  const selfEmployed = Boolean(snapshot.business);
  const facts = [
    { icon: Languages, label: t.language, value: t.languages[snapshot.profile.preferredLanguage] ?? snapshot.profile.preferredLanguage },
    { icon: Globe2, label: t.country, value: o.country(snapshot.profile.countryOfResidence) },
    { icon: Clock, label: t.timezone, value: timezoneLabel(snapshot.profile.timezone, locale) },
    { icon: Coins, label: t.currency, value: currencyLabel(snapshot.profile.currency, locale) },
  ];
  return (
    <section className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
      <div className="relative bg-navy px-5 pb-12 pt-6 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-action/40 blur-3xl" />
      </div>
      <div className="relative -mt-10 px-5 pb-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-brand-action text-2xl font-semibold text-white ring-4 ring-surface">
              {initials(snapshot.profile.displayName) || "·"}
            </span>
            <div className="pt-11">
              <h2 className="text-2xl font-semibold tracking-tight text-navy">{snapshot.profile.displayName}</h2>
              <p className="text-sm text-muted">{o.situation({ salaried, selfEmployed })}</p>
            </div>
          </div>
          {links ? (
            <div className="flex flex-wrap gap-2">
              <Link href={links.profile} className={buttonClassName("primary")}>
                <Pencil aria-hidden="true" className="mr-1.5 h-4 w-4" />
                {t.edit}
              </Link>
              <Link href={links.professional} className={buttonClassName("secondary")}>
                {t.professional}
              </Link>
            </div>
          ) : null}
        </div>
        {snapshot.business ? (
          <p className="mt-4 flex items-start gap-2 rounded-control bg-brand-soft px-3 py-2 text-sm text-navy">
            <Briefcase aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-action" />
            <span>
              <span className="font-semibold">{t.activity}:</span> {snapshot.business.activityDescription}
            </span>
          </p>
        ) : null}
        <dl className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 rounded-control bg-paper px-3 py-2.5">
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
              <div className="min-w-0">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="truncate text-sm font-semibold text-navy">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
