import type { ReactNode } from "react";
import Link from "next/link";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { overviewMetrics } from "@/features/dashboard/metrics";
import { periodPresets, type ResolvedPeriod } from "@/features/finance/periods";
import type { CurrencyTotals } from "@/features/finance/totals";
import type { AccountSnapshot } from "@/features/profile/account";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { currencyLabel, timezoneLabel } from "@/lib/i18n/names";
import { overviewText } from "@/lib/i18n/overview";

function amountClass(minor: number): string {
  if (minor < 0) {
    return "text-coral-ink";
  }
  if (minor > 0) {
    return "text-sage-ink";
  }
  return "text-navy";
}

function EmptyAmount({ label }: { label: string }) {
  return (
    <dd className="mt-3 text-4xl font-extrabold tracking-tight text-navy tabular-nums">
      <span aria-hidden="true">—</span>
      <span className="sr-only">{label}</span>
    </dd>
  );
}

export function PersonalizedOverview({
  snapshot,
  period,
  totals,
  totalsMessage,
  highlight,
}: {
  snapshot: AccountSnapshot;
  period: ResolvedPeriod;
  totals: CurrencyTotals[];
  totalsMessage: string | null;
  /** Shown right under the greeting, before the financial position. */
  highlight?: ReactNode;
}) {
  const salaried = Boolean(snapshot.employment);
  const selfEmployed = Boolean(snapshot.business);
  const locale = uiLocale(snapshot.profile.preferredLanguage);
  const t = overviewText[locale];
  const checklist = t.checklist({ salaried, selfEmployed });
  const money = (minor: number, currency: string) => formatMoney(minor, currency, locale);
  // English keeps the label built with the period. Spanish rebuilds it from the same dates.
  const periodText =
    locale === "en"
      ? period.label
      : period.from && period.to
        ? `${t.periodPresets[period.preset]} · ${formatDate(period.from, locale)} – ${formatDate(period.to, locale)}`
        : t.periodPresets[period.preset];
  const periodMessage = period.message ? t.invalidPeriod : null;

  return (
    <div className="min-w-0 space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">{t.hello(snapshot.profile.displayName)}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">
          {t.country(snapshot.profile.countryOfResidence)} · {t.taxJurisdiction} {t.country(snapshot.profile.taxJurisdiction)} · {t.situation({ salaried, selfEmployed })}
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">{t.jurisdictionNote(snapshot.profile.taxJurisdiction)}</p>
      </header>

      {highlight}

      <section aria-labelledby="position-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="position-heading" className="text-2xl font-semibold text-navy">
            {t.position}
          </h2>
          <p className="text-sm text-muted">
            {t.periodLabel}: {periodText}
          </p>
        </div>
        <form method="get" action="/overview" className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field id="period" label={t.periodLabel}>
            <Select id="period" name="period" defaultValue={period.preset}>
              {periodPresets.map((preset) => (
                <option key={preset} value={preset}>
                  {t.periodPresets[preset]}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="from" label={t.from} hint={t.customHint}>
            <Input id="from" name="from" type="date" defaultValue={period.preset === "custom" ? (period.from ?? "") : ""} />
          </Field>
          <Field id="to" label={t.to} hint={t.customHint}>
            <Input id="to" name="to" type="date" defaultValue={period.preset === "custom" ? (period.to ?? "") : ""} />
          </Field>
          <div className="flex items-end">
            <Button type="submit" className="w-full sm:w-auto">
              {t.apply}
            </Button>
          </div>
        </form>
        {periodMessage ? (
          <p className="mt-4 text-sm text-danger" role="alert">
            {periodMessage}
          </p>
        ) : null}
        {totalsMessage ? (
          <p className="mt-4 text-sm text-danger" role="alert">
            {translateMessage(totalsMessage, locale)}
          </p>
        ) : null}
        {totals.length > 0 ? (
          <p className="mt-4 text-sm leading-6 text-ink">{t.suggestedNote}</p>
        ) : null}
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {totals.length > 0 ? (
            <>
              <Card className="p-5">
                <dt className="text-sm font-semibold text-muted">{t.income}</dt>
                <dd className="mt-3 space-y-1">
                  {totals.map((row) => (
                    <p key={row.currency} className={`text-3xl font-semibold tracking-tight tabular-nums ${amountClass(row.incomeMinor)}`}>
                      {money(row.incomeMinor, row.currency)}
                    </p>
                  ))}
                </dd>
                <p className="mt-3 text-sm text-ink">{t.incomeDetail}</p>
                <p className="mt-2 text-xs font-medium text-muted">{t.actualSuggested}</p>
              </Card>
              <Card className="p-5">
                <dt className="text-sm font-semibold text-muted">{t.expenses}</dt>
                <dd className="mt-3 space-y-1">
                  {totals.map((row) => (
                    <p key={row.currency} className={`text-3xl font-semibold tracking-tight tabular-nums ${amountClass(row.expensesMinor)}`}>
                      {money(row.expensesMinor, row.currency)}
                    </p>
                  ))}
                </dd>
                <p className="mt-3 text-sm text-ink">{t.expensesDetail}</p>
                <p className="mt-2 text-xs font-medium text-muted">{t.actualSuggested}</p>
              </Card>
              <Card className="p-5">
                <dt className="text-sm font-semibold text-muted">{t.netCashFlow}</dt>
                <dd className="mt-3 space-y-1">
                  {totals.map((row) => (
                    <p key={row.currency} className={`text-3xl font-semibold tracking-tight tabular-nums ${amountClass(row.netCashFlowMinor)}`}>
                      {money(row.netCashFlowMinor, row.currency)}
                    </p>
                  ))}
                </dd>
                <p className="mt-3 text-sm text-ink">{t.netDetail}</p>
                <p className="mt-2 text-xs font-medium text-muted">{t.actualSuggested}</p>
              </Card>
            </>
          ) : (
            overviewMetrics
              .filter((metric) => metric.kind === "actual")
              .map((metric) => (
                <Card key={metric.id} className="p-5">
                  <dt className="text-sm font-semibold text-muted">{t.metric(metric.id, metric).label}</dt>
                  <EmptyAmount label={t.noAmount} />
                  <p className="mt-3 text-sm text-ink">{totalsMessage || period.message ? t.noTotal : t.metric(metric.id, metric).detail}</p>
                  <p className="mt-2 text-xs font-medium text-muted">{t.actualEmpty}</p>
                </Card>
              ))
          )}
          {overviewMetrics
            .filter((metric) => metric.kind === "estimate")
            .map((metric) => (
              <Card key={metric.id} className="p-5">
                <dt className="text-sm font-semibold text-muted">{t.metric(metric.id, metric).label}</dt>
                <EmptyAmount label={t.noAmount} />
                <p className="mt-3 text-sm text-ink">{t.metric(metric.id, metric).detail}</p>
                {metric.href ? (
                  <Link href={metric.href} className={buttonClassName("primary", "mt-3")}>
                    {metric.href === "/taxes" ? t.openTaxes : t.openSocialSecurity}
                  </Link>
                ) : null}
                <p className="mt-2 text-xs font-medium text-muted">{t.estimateNoAmount}</p>
              </Card>
            ))}
        </dl>
        {totals.length > 0 ? (
          <Card className="mt-4 p-5">
            <h3 className="text-lg font-semibold text-navy">{t.breakdownTitle}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              {t.breakdownNote}
            </p>
            {totals.map((row) => (
              <dl key={row.currency} className="mt-4 max-w-md space-y-2 text-sm text-ink">
                {[
                  [t.income, row.incomeMinor],
                  [t.expenses, row.expensesMinor],
                  [t.taxSocial, row.taxSocialMinor],
                  [t.refunds, row.refundsMinor],
                  [t.financing, row.financingMinor],
                  [t.unlabeled, row.uncategorizedMinor],
                ].map(([label, minor]) => (
                  <div key={String(label)} className="flex items-baseline justify-between gap-4">
                    <dt>{label}</dt>
                    <dd className="tabular-nums">{money(Number(minor), row.currency)}</dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2 font-semibold text-navy">
                  <dt>{t.netCashFlow}</dt>
                  <dd className="tabular-nums">{money(row.netCashFlowMinor, row.currency)}</dd>
                </div>
              </dl>
            ))}
          </Card>
        ) : null}
        {totals.length > 0 ? (
          <Card className="mt-4 p-5">
            <h3 className="text-lg font-semibold text-navy">{t.unlabeledTitle}</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-ink">
              {totals.map((row) => (
                <li key={row.currency}>
                  {t.movements(row.uncategorizedMovements)} · {money(row.uncategorizedMinor, row.currency)}
                </li>
              ))}
            </ul>
            <Link href="/transactions?uncategorized=1" className={`${buttonClassName("primary", "mt-4 w-full sm:w-auto")}`}>
              {t.reviewUnlabeled}
            </Link>
          </Card>
        ) : null}
      </section>

      <section aria-labelledby="profile-heading" className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 id="profile-heading" className="text-2xl font-semibold text-navy">
            {t.savedProfile}
          </h2>
          <dl className="mt-4 space-y-3 text-sm leading-6">
            <div>
              <dt className="font-semibold text-muted">{t.currencyAndZone}</dt>
              <dd className="text-navy">
                {currencyLabel(snapshot.profile.currency, locale)} · {timezoneLabel(snapshot.profile.timezone, locale)}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-muted">{t.employment}</dt>
              <dd className="text-navy">
                {snapshot.employment
                  ? `${snapshot.employment.employerName ?? t.employerNotNamed}. ${t.enteredIncome(
                      snapshot.employment.grossAnnualIncome
                        ? `${snapshot.employment.grossAnnualIncome} ${snapshot.employment.currency}`
                        : null,
                    )}`
                  : t.noSalaried}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-muted">{t.selfEmployment}</dt>
              <dd className="break-words text-navy">
                {snapshot.business
                  ? `${snapshot.business.activityDescription}. ${t.registration(snapshot.business.registrationStatus)} ${t.vatRegistered(snapshot.business.vatRegistered)}`
                  : t.noSelfEmployment}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-muted">
            {t.enteredIncomeNote}
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">{t.nextSteps}</h2>
          <ul className="mt-4 space-y-4">
            {checklist.map((item) => (
              <li key={item.id} className="min-w-0">
                <p className="text-sm font-semibold text-navy">
                  {item.title}{" "}
                  <span className="font-medium text-muted">· {item.state === "later" ? t.stateLater : item.state === "done" ? t.stateDone : t.stateOpen}</span>
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">{item.detail}</p>
                {item.href ? (
                  <Link href={item.href} className="mt-1 inline-flex text-sm font-semibold text-navy underline decoration-line underline-offset-4">
                    {item.linkLabel ?? t.edit}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/settings/profile" className={buttonClassName("secondary")}>
          {t.profileSettings}
        </Link>
        <Link href="/settings/professional" className={buttonClassName("secondary")}>
          {t.professionalDetails}
        </Link>
      </div>
    </div>
  );
}
