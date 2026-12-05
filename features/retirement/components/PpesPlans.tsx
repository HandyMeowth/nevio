import { ExternalLink, Gift } from "lucide-react";
import { fundsInvite, ppesCheckedOn, ppesPlans, ppesSources } from "@/features/retirement/ppes-plans";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { retirementText } from "@/lib/i18n/retirement";

function percent(hundredths: number, locale: UiLocale): string {
  const value = (hundredths / 100).toFixed(2);
  return locale === "es" ? `${value.replace(".", ",")} %` : `${value}%`;
}

/** The PPES on the market, neutral and alphabetical, and an optional invitation for funds. Same in the app and the demo. */
export function PpesPlans({ locale }: { locale: UiLocale }) {
  const t = retirementText[locale];
  const highest = Math.max(...ppesPlans.map((plan) => plan.costHundredths));
  const plans = [...ppesPlans].sort((left, right) => left.name.localeCompare(right.name, "es"));
  return (
    <div className="space-y-4">
      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">{t.plansTitle}</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">{t.plansIntro}</p>
        <ul className="mt-4 divide-y divide-line">
          {plans.map((plan) => (
            <li key={plan.name} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-navy">{plan.name}</p>
                <p className="text-xs text-muted">
                  {plan.manager} · {plan.equity[locale]}
                </p>
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted">{t.plansCost}</span>
                  <span className="font-semibold tabular-nums text-navy">{percent(plan.costHundredths, locale)}</span>
                </div>
                <div className="mt-1 h-2 rounded-pill bg-paper">
                  <div className="h-2 rounded-pill bg-coral/80" style={{ width: `${Math.round((plan.costHundredths / highest) * 100)}%` }} />
                </div>
              </div>
              <a href={plan.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
                {t.plansOpen}
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-5 text-muted">
          {t.plansCostHint}. {t.plansChecked(formatDate(ppesCheckedOn, locale))} {t.plansNeutral}{" "}
          {ppesSources.map((source, index) => (
            <span key={source.url}>
              {index > 0 ? ", " : ""}
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-2">
                {source.publisher}
              </a>
            </span>
          ))}
          .
        </p>
      </section>

      {fundsInvite ? (
        <section className="rounded-card border border-sage-ink/20 bg-sage-soft/60 p-5">
          <p className="inline-flex rounded-pill bg-surface px-2.5 py-1 text-xs font-semibold text-sage-ink ring-1 ring-sage-ink/20">{t.inviteTag}</p>
          <p className="mt-3 flex items-center gap-2 font-semibold text-navy">
            <Gift aria-hidden="true" className="h-5 w-5 text-sage-ink" />
            {t.inviteTitle}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink">{t.inviteBody(fundsInvite.provider, fundsInvite.benefit[locale])}</p>
          <p className="mt-1 text-xs leading-5 text-muted">{t.inviteNotPension}</p>
          <a href={fundsInvite.url} target="_blank" rel="noopener noreferrer sponsored" className="mt-3 inline-flex items-center gap-1.5 rounded-control bg-sage-ink px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">
            {t.inviteCta(fundsInvite.provider)}
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
          </a>
        </section>
      ) : null}
    </div>
  );
}
