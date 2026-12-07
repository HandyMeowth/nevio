"use client";

import { useActionState, useEffect, useMemo, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { modelo130BoxOrder, type Modelo130Estimate } from "@/features/taxes/modelo130";
import { estimateModelo130Action, type Modelo130ActionState } from "@/features/taxes/services/actions";
import { translateLine } from "@/lib/i18n/assumptions";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { translateState } from "@/lib/i18n/messages";
import { ImportGuideLink } from "@/features/guides/components/ImportGuideLink";
import { uiLocale, type UiLocale } from "@/lib/i18n/locale";
import { isPersonalTaxId } from "@/features/taxes/aeat/tax-id";
import { aeatText } from "@/lib/i18n/aeat";
import { taxesText, type TaxesText } from "@/lib/i18n/taxes";

const idle: Modelo130ActionState = { status: "idle", message: "", fieldErrors: {}, estimate: null };

function fieldProps(id: string, hint: string | undefined, error: string | undefined) {
  return {
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy(id, hint, error),
  };
}

type FormText = TaxesText["m130"];

function EstimateResult({ estimate, t, locale }: { estimate: Modelo130Estimate; t: FormText; locale: UiLocale }) {
  const meaning = estimate.box19Meaning === "to-pay" ? t.toPay : t.negativeReturn;
  return (
    <section id="modelo-130-result" aria-labelledby="modelo-130-result-heading" className="space-y-6">
      <div>
        <Badge variant="brand">{t.estimate}</Badge>
        <h2 id="modelo-130-result-heading" className="mt-3 text-4xl font-semibold tracking-tight text-navy tabular-nums">
          {formatMoney(estimate.amountMinor, estimate.currency, locale)}
        </h2>
        <p className="mt-2 text-lg text-navy">
          {t.box19} {meaning}
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          {t.periodLine(
            estimate.period.quarter,
            estimate.period.fiscalYear,
            formatDate(estimate.period.cumulativeFrom, locale),
            formatDate(estimate.period.cumulativeTo, locale),
            formatDate(estimate.calculatedOn, locale),
            estimate.jurisdiction,
          )}
        </p>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-navy">{t.boxes}</h3>
        <div className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>{t.colBox}</Th>
                <Th>{t.colWhat}</Th>
                <Th numeric>{t.colAmount}</Th>
              </tr>
            </thead>
            <tbody>
              {modelo130BoxOrder.map((box) => (
                <tr key={box}>
                  <Td>
                    <span className={box === "19" ? "font-semibold text-navy" : undefined}>{box}</span>
                  </Td>
                  <Td>{t.boxDetails[box]}</Td>
                  <Td numeric>
                    <span className={box === "19" ? "font-semibold text-navy" : undefined}>
                      {formatMoney(estimate.boxes[box], estimate.currency, locale)}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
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
              {rule.pendingLegalBasis ? (
                <p className="mt-3 text-sm font-semibold text-navy">
                  {t.legalPending}
                  <span className="mt-1 block font-normal leading-6 text-ink">
                    {translateLine(rule.pendingLegalBasis.reason, locale)} {t.recheck(formatDate(rule.pendingLegalBasis.recheckOn, locale))}
                  </span>
                </p>
              ) : null}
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

      <div>
        <h3 className="text-2xl font-semibold text-navy">{t.assumptions}</h3>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
          {estimate.assumptions.map((assumption) => (
            <li key={assumption}>{translateLine(assumption, locale)}</li>
          ))}
        </ul>
      </div>

      {estimate.missing.length > 0 ? (
        <div>
          <h3 className="text-2xl font-semibold text-navy">{t.missing}</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
            {estimate.missing.map((item) => (
              <li key={item}>{translateLine(item, locale)}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function QuarterFields({
  quarter,
  state,
  t,
}: {
  quarter: 1 | 2 | 3;
  state: Modelo130ActionState;
  t: FormText;
}) {
  const filedId = `q${quarter}Filed`;
  const amountId = `q${quarter}Box07`;
  const hint = t.quarterHint;
  const error = state.fieldErrors[amountId];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={filedId} label={t.quarter(quarter)} error={state.fieldErrors[filedId]}>
        <Select id={filedId} name={filedId} defaultValue="not-filed" {...fieldProps(filedId, undefined, state.fieldErrors[filedId])}>
          <option value="not-filed">{t.notFiled}</option>
          <option value="filed">{t.filed}</option>
        </Select>
      </Field>
      <Field id={amountId} label={t.quarterBox07(quarter)} hint={hint} error={error}>
        <Input id={amountId} name={amountId} inputMode="decimal" autoComplete="off" {...fieldProps(amountId, hint, error)} />
      </Field>
    </div>
  );
}

export type Modelo130FormSuggestion = {
  income: string;
  expenses: string;
  withholdings: string;
  used: number;
  missingDetails: number;
  otherLabel: number;
  otherCurrency: number;
};

type AeatFileError = "taxid" | "name" | "input" | "read" | "plan";

export function Modelo130Form({
  suggestion,
  locale,
  fileError = null,
  simplifiedModality = false,
  estimateAction = estimateModelo130Action,
  afterEstimate,
}: {
  suggestion: Modelo130FormSuggestion | null;
  locale: string;
  fileError?: AeatFileError | null;
  /** Profile answer. An unanswered profile is passed as true by the taxes page. */
  simplifiedModality?: boolean;
  /** For the public calculator: an action that needs no account. */
  estimateAction?: typeof estimateModelo130Action;
  /** For the public calculator: shown under the result in place of the AEAT file, which needs an account. */
  afterEstimate?: ReactNode;
}) {
  const language = uiLocale(locale);
  const t = taxesText[language].m130;
  const amountHint = t.amountHint;
  const [rawState, action, pending] = useActionState(estimateAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();
  const a = aeatText[language];
  const [aeatError, setAeatError] = useState<AeatFileError | null>(fileError);

  useEffect(() => {
    if (state.status === "error") {
      document.getElementById("modelo-130-status")?.scrollIntoView({ block: "nearest" });
    }
    if (state.status === "estimate") {
      document.getElementById("modelo-130-result")?.scrollIntoView({ block: "start" });
    }
  }, [state]);

  // Called by hand so the figures stay in the form. A form action resets the fields when it finishes.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (submitter instanceof HTMLElement && submitter.dataset.aeat === "file") {
      // The download is a plain form post to the file route. Only the identity is checked here first.
      const taxId = String(formData.get("aeatTaxId") ?? "").toUpperCase().replace(/[\s-]/g, "");
      const surnames = String(formData.get("aeatSurnames") ?? "").trim();
      const firstName = String(formData.get("aeatFirstName") ?? "").trim();
      const problem = !isPersonalTaxId(taxId) ? "taxid" : surnames.length < 2 || firstName.length < 2 ? "name" : null;
      setAeatError(problem);
      if (problem) {
        event.preventDefault();
      }
      return;
    }
    event.preventDefault();
    // The identity typed for the file never travels with an estimate.
    for (const name of ["aeatTaxId", "aeatSurnames", "aeatFirstName"]) {
      formData.delete(name);
    }
    startTransition(() => action(formData));
  }

  const priorHint = t.priorHint;

  return (
    <div className="space-y-8">
      {state.message ? (
        <p id="modelo-130-status" className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.estimate ? <EstimateResult estimate={state.estimate} t={t} locale={language} /> : null}
      {state.estimate && afterEstimate !== undefined ? afterEstimate : null}
      {afterEstimate === undefined && (state.estimate || aeatError) ? (
        <section id="aeat-file-130" className="rounded-card border border-line bg-surface p-5">
          <h2 className="text-lg font-semibold text-navy">{a.title}</h2>
          <p className="mt-2 text-sm leading-6 text-ink">{a.m130.intro}</p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-6 text-ink">
            {a.m130.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-3 text-sm leading-6 text-muted">{a.m130.note}</p>
          {aeatError ? (
            <p className="mt-3 text-sm leading-6 text-danger" role="alert">
              {aeatError === "input" ? a.m130.inputError : a.errors[aeatError]}
            </p>
          ) : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-sm font-medium text-navy" htmlFor="aeatTaxId130">
              {a.taxId}
              <Input id="aeatTaxId130" name="aeatTaxId" form="modelo-130-form" maxLength={12} autoComplete="off" spellCheck={false} className="mt-2" />
            </label>
            <label className="block text-sm font-medium text-navy" htmlFor="aeatSurnames130">
              {a.m130.surnames}
              <Input id="aeatSurnames130" name="aeatSurnames" form="modelo-130-form" maxLength={60} autoComplete="off" className="mt-2" />
            </label>
            <label className="block text-sm font-medium text-navy" htmlFor="aeatFirstName130">
              {a.m130.firstName}
              <Input id="aeatFirstName130" name="aeatFirstName" form="modelo-130-form" maxLength={20} autoComplete="off" className="mt-2" />
            </label>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{a.privacy}</p>
          <Button type="submit" form="modelo-130-form" formAction="/api/aeat/modelo-130" formMethod="post" data-aeat="file" className="mt-3">
            {a.download}
          </Button>
          <ImportGuideLink locale={uiLocale(locale)} />
        </section>
      ) : null}
      {suggestion ? (
        <div className="rounded-card border border-line bg-surface p-5 text-sm leading-6 text-ink">
          <h2 className="text-lg font-semibold text-navy">{t.suggestionTitle}</h2>
          <p className="mt-2">{t.suggestionBody(suggestion.used)}</p>
          <p className="mt-2">{t.suggestionLeftOut(suggestion.missingDetails, suggestion.otherLabel, suggestion.otherCurrency)}</p>
          <p className="mt-2">{t.suggestionNote}</p>
        </div>
      ) : null}
      <form id="modelo-130-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <input type="hidden" name="quarter" value="4" />
        <input type="hidden" name="fiscalYear" value="2026" />
        <Field id="income" label={t.income} hint={amountHint} error={state.fieldErrors.income}>
          <Input id="income" name="income" inputMode="decimal" autoComplete="off" defaultValue={suggestion?.income} {...fieldProps("income", amountHint, state.fieldErrors.income)} />
        </Field>
        <Field
          id="expenses"
          label={t.expenses}
          hint={amountHint}
          error={state.fieldErrors.expenses}
        >
          <Input id="expenses" name="expenses" inputMode="decimal" autoComplete="off" defaultValue={suggestion?.expenses} {...fieldProps("expenses", amountHint, state.fieldErrors.expenses)} />
        </Field>
        <Field
          id="simplified"
          label={t.simplified}
          hint={t.simplifiedHint}
          error={state.fieldErrors.simplified}
        >
          <Select id="simplified" name="simplified" defaultValue={simplifiedModality ? "yes" : "no"} {...fieldProps("simplified", t.simplifiedHint, state.fieldErrors.simplified)}>
            <option value="no">{t.no}</option>
            <option value="yes">{t.yes}</option>
          </Select>
        </Field>
        <Field id="withholdings" label={t.withholdings} hint={amountHint} error={state.fieldErrors.withholdings}>
          <Input
            id="withholdings"
            name="withholdings"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={suggestion?.withholdings}
            {...fieldProps("withholdings", amountHint, state.fieldErrors.withholdings)}
          />
        </Field>
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold text-navy">{t.box07Legend}</legend>
          <QuarterFields quarter={1} state={state} t={t} />
          <QuarterFields quarter={2} state={state} t={t} />
          <QuarterFields quarter={3} state={state} t={t} />
        </fieldset>
        <Field
          id="unusedNegativeResults"
          label={t.unused}
          hint={t.unusedHint}
          error={state.fieldErrors.unusedNegativeResults}
        >
          <Input
            id="unusedNegativeResults"
            name="unusedNegativeResults"
            inputMode="decimal"
            autoComplete="off"
            defaultValue="0,00"
            {...fieldProps(
              "unusedNegativeResults",
              t.unusedHint,
              state.fieldErrors.unusedNegativeResults,
            )}
          />
        </Field>
        <Field id="priorYear" label={t.priorYear} error={state.fieldErrors.priorYear}>
          <Select id="priorYear" name="priorYear" defaultValue="no-activity" {...fieldProps("priorYear", undefined, state.fieldErrors.priorYear)}>
            <option value="no-activity">{t.priorNoActivity}</option>
            <option value="net-income">{t.priorNet}</option>
          </Select>
        </Field>
        <Field id="priorYearNet" label={t.priorYearNet} hint={priorHint} error={state.fieldErrors.priorYearNet}>
          <Input id="priorYearNet" name="priorYearNet" inputMode="decimal" autoComplete="off" {...fieldProps("priorYearNet", priorHint, state.fieldErrors.priorYearNet)} />
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? t.estimating : t.submit}
        </Button>
      </form>
    </div>
  );
}
