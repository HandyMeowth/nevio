"use client";

import { useActionState, useEffect, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatCalendarDate } from "@/features/finance/format";
import { formatMinor } from "@/features/finance/money";
import type { RetaEstimate } from "@/features/social-security/reta";
import { estimateRetaAction, type RetaActionState } from "@/features/social-security/services/actions";

const idle: RetaActionState = { status: "idle", message: "", fieldErrors: {}, estimate: null };

const amountHint = "European 1.234,56 or English 1,234.56. Use 0,00 or 0.00 if there is nothing to report.";

function fieldProps(id: string, hint: string | undefined, error: string | undefined) {
  return {
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy(id, hint, error),
  };
}

function formatRate(hundredthsOfPercent: number): string {
  const whole = Math.trunc(hundredthsOfPercent / 100);
  const fraction = String(hundredthsOfPercent % 100).padStart(2, "0");
  return `${whole}.${fraction}%`;
}

function tableLabel(table: RetaEstimate["steps"]["table"]): string {
  return table === "reduced" ? "Reduced table" : "General table";
}

function EstimateResult({ estimate }: { estimate: RetaEstimate }) {
  const steps = estimate.steps;
  return (
    <section id="reta-result" aria-labelledby="reta-result-heading" className="space-y-6">
      <div>
        <Badge variant="brand">Estimate</Badge>
        <h2 id="reta-result-heading" className="mt-3 text-4xl font-semibold tracking-tight text-navy">
          {tableLabel(steps.table)}, bracket {steps.bracket}
        </h2>
        <p className="mt-2 text-lg text-navy">
          Monthly contribution from {formatMinor(steps.minimumContributionMinor, estimate.currency)} to{" "}
          {formatMinor(steps.maximumContributionMinor, estimate.currency)}
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Contribution base from {formatMinor(steps.minimumBaseMinor, estimate.currency)} to{" "}
          {formatMinor(steps.maximumBaseMinor, estimate.currency)}. Total rate {formatRate(steps.totalRateHundredthsOfPercent)}.{" "}
          {estimate.period.year}, calculated {formatCalendarDate(estimate.calculatedOn)}. {estimate.jurisdiction}. Nothing here is an
          official assessment.
        </p>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-navy">Income used for the bracket</h3>
        <dl className="mt-4 space-y-3 text-sm leading-6">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Net result entered</dt>
            <dd className="font-semibold text-navy tabular-nums">{formatMinor(steps.netIncomeMinor, estimate.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Contributions added back</dt>
            <dd className="font-semibold text-navy tabular-nums">{formatMinor(steps.contributionsMinor, estimate.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Sum</dt>
            <dd className="font-semibold text-navy tabular-nums">
              {formatMinor(steps.incomeAfterAddingContributionsMinor, estimate.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Generic-expense deduction ({steps.deductionPercent}%)</dt>
            <dd className="font-semibold text-navy tabular-nums">{formatMinor(steps.deductionMinor, estimate.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Yearly income for the bracket</dt>
            <dd className="font-semibold text-navy tabular-nums">{formatMinor(steps.yearlyIncomeMinor, estimate.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Monthly income for the bracket</dt>
            <dd className="font-semibold text-navy tabular-nums">{formatMinor(steps.monthlyIncomeMinor, estimate.currency)}</dd>
          </div>
        </dl>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-navy">Rules</h3>
        <ul className="mt-4 space-y-4">
          {estimate.rules.map((rule) => (
            <li key={rule.id} className="rounded-card border border-line bg-surface p-5">
              <p className="font-semibold text-navy">{rule.id}</p>
              <p className="mt-1 text-sm text-muted">
                Version {rule.version} · {rule.status}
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
                      {source.publisher} · Consulted {formatCalendarDate(source.consultedOn)}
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

export function RetaForm() {
  const [state, action, pending] = useActionState(estimateRetaAction, idle);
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

  const netHint = `${amountHint} A loss is allowed.`;

  return (
    <div className="space-y-8">
      {state.message ? (
        <p id="reta-status" className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.estimate ? <EstimateResult estimate={state.estimate} /> : null}
      <form id="reta-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <input type="hidden" name="year" value="2026" />
        <Field id="netIncome" label="Expected annual net result of the activities" hint={netHint} error={state.fieldErrors.netIncome}>
          <Input id="netIncome" name="netIncome" inputMode="decimal" autoComplete="off" {...fieldProps("netIncome", netHint, state.fieldErrors.netIncome)} />
        </Field>
        <Field
          id="contributions"
          label="Social contributions already included in the year's expenses"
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
          label="Company partner"
          hint="A company partner uses the 3% deduction. The 90-day registration condition is not checked."
          error={state.fieldErrors.companyPartner}
        >
          <Select
            id="companyPartner"
            name="companyPartner"
            defaultValue="no"
            {...fieldProps("companyPartner", "A company partner uses the 3% deduction. The 90-day registration condition is not checked.", state.fieldErrors.companyPartner)}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </Select>
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Estimating…" : "Estimate the contribution range"}
        </Button>
      </form>
    </div>
  );
}
