"use client";

import { BaseChoiceTable } from "@/features/social-security/components/BaseChoiceTable";
import { useActionState, useEffect, useMemo, useTransition, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { RetaEstimate } from "@/features/social-security/reta";
import { estimateRetaAction, type RetaActionState } from "@/features/social-security/services/actions";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { translateState } from "@/lib/i18n/messages";
import { uiLocale, type UiLocale } from "@/lib/i18n/locale";
import { socialText, type SocialText } from "@/lib/i18n/social";

const idle: RetaActionState = { status: "idle", message: "", fieldErrors: {}, estimate: null };

function fieldProps(id: string, hint: string | undefined, error: string | undefined) {
  return {
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy(id, hint, error),
  };
}

function formatRate(hundredthsOfPercent: number, locale: UiLocale): string {
  const whole = Math.trunc(hundredthsOfPercent / 100);
  const fraction = String(hundredthsOfPercent % 100).padStart(2, "0");
  return locale === "es" ? `${whole},${fraction} %` : `${whole}.${fraction}%`;
}

type RetaText = SocialText["reta"];

function EstimateResult({ estimate, t, locale }: { estimate: RetaEstimate; t: RetaText; locale: UiLocale }) {
  const steps = estimate.steps;
  const money = (minor: number) => formatMoney(minor, estimate.currency, locale);
  return (
    <section id="reta-result" aria-labelledby="reta-result-heading" className="space-y-6">
      <div>
        <Badge variant="brand">{t.estimate}</Badge>
        <h2 id="reta-result-heading" className="mt-3 text-4xl font-extrabold tracking-tight text-navy">
          {t.table(steps.table, steps.bracket)}
        </h2>
        <p className="mt-2 text-lg text-navy">
          {t.contribution(money(steps.minimumContributionMinor), money(steps.maximumContributionMinor))}
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          {t.detail(
            money(steps.minimumBaseMinor),
            money(steps.maximumBaseMinor),
            formatRate(steps.totalRateHundredthsOfPercent, locale),
            estimate.period.year,
            formatDate(estimate.calculatedOn, locale),
            estimate.jurisdiction,
          )}
        </p>
      </div>

      <BaseChoiceTable steps={steps} locale={locale} />

      <div>
        <h3 className="text-2xl font-semibold text-navy">{t.incomeTitle}</h3>
        <dl className="mt-4 space-y-3 text-sm leading-6">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t.netEntered}</dt>
            <dd className="font-semibold text-navy tabular-nums">{money(steps.netIncomeMinor)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t.contributionsAdded}</dt>
            <dd className="font-semibold text-navy tabular-nums">{money(steps.contributionsMinor)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t.sum}</dt>
            <dd className="font-semibold text-navy tabular-nums">
              {money(steps.incomeAfterAddingContributionsMinor)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t.deduction(steps.deductionPercent)}</dt>
            <dd className="font-semibold text-navy tabular-nums">{money(steps.deductionMinor)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t.yearly}</dt>
            <dd className="font-semibold text-navy tabular-nums">{money(steps.yearlyIncomeMinor)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t.monthly}</dt>
            <dd className="font-semibold text-navy tabular-nums">{money(steps.monthlyIncomeMinor)}</dd>
          </div>
        </dl>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-navy">{t.rules}</h3>
        <ul className="mt-4 space-y-4">
          {estimate.rules.map((rule) => (
            <li key={rule.id} className="rounded-card border border-line bg-surface p-5">
              <p className="font-semibold text-navy">{rule.id}</p>
              <p className="mt-1 text-sm text-muted">
                {t.version} {rule.version} · {rule.status}
              </p>
              <ul className="mt-3 space-y-2">
                {rule.sources.map((source) => (
                  <li key={source.url} className="text-sm leading-6">
                    <a
                      href={source.url}
                      className="font-semibold text-navy underline decoration-line underline-offset-4"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {source.title}
                    </a>
                    <p className="text-muted">
                      {source.publisher} · {t.consulted} {formatDate(source.consultedOn, locale)}
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * `estimateAction` and `afterEstimate` are for the public calculator: an action that needs no
 * account, and what to show under the result.
 */
export function RetaForm({ locale, estimateAction = estimateRetaAction, afterEstimate = null }: { locale: string; estimateAction?: typeof estimateRetaAction; afterEstimate?: ReactNode }) {
  const language = uiLocale(locale);
  const t = socialText[language].reta;
  const amountHint = t.amountHint;
  const [rawState, action, pending] = useActionState(estimateAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (state.status === "error") {
      document.getElementById("reta-status")?.scrollIntoView({ block: "nearest" });
    }
    if (state.status === "estimate") {
      document.getElementById("reta-result")?.scrollIntoView({ block: "start" });
    }
  }, [state]);

  // Called by hand so the figures stay in the form. A form action resets the fields when it finishes.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  const netHint = `${amountHint} ${t.lossAllowed}`;

  return (
    <div className="space-y-8">
      {state.message ? (
        <p id="reta-status" className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.estimate ? <EstimateResult estimate={state.estimate} t={t} locale={language} /> : null}
      {state.estimate ? afterEstimate : null}
      <form id="reta-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <input type="hidden" name="year" value="2026" />
        <Field id="netIncome" label={t.netIncome} hint={netHint} error={state.fieldErrors.netIncome}>
          <Input id="netIncome" name="netIncome" inputMode="decimal" autoComplete="off" {...fieldProps("netIncome", netHint, state.fieldErrors.netIncome)} />
        </Field>
        <Field
          id="contributions"
          label={t.contributions}
          hint={amountHint}
          error={state.fieldErrors.contributions}
        >
          <Input
            id="contributions"
            name="contributions"
            inputMode="decimal"
            autoComplete="off"
            {...fieldProps("contributions", amountHint, state.fieldErrors.contributions)}
          />
        </Field>
        <Field
          id="companyPartner"
          label={t.partner}
          hint={t.partnerHint}
          error={state.fieldErrors.companyPartner}
        >
          <Select
            id="companyPartner"
            name="companyPartner"
            defaultValue="no"
            {...fieldProps("companyPartner", t.partnerHint, state.fieldErrors.companyPartner)}
          >
            <option value="no">{t.no}</option>
            <option value="yes">{t.yes}</option>
          </Select>
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? t.estimating : t.submit}
        </Button>
      </form>
    </div>
  );
}
