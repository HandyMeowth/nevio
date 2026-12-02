"use client";

import { useActionState, useEffect, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { formatCalendarDate } from "@/features/finance/format";
import { formatMinor } from "@/features/finance/money";
import { modelo130BoxOrder, type Modelo130Box, type Modelo130Estimate } from "@/features/taxes/modelo130";
import { estimateModelo130Action, type Modelo130ActionState } from "@/features/taxes/services/actions";

const idle: Modelo130ActionState = { status: "idle", message: "", fieldErrors: {}, estimate: null };

const amountHint = "European 1.234,56 or English 1,234.56. Use 0,00 or 0.00 if there is nothing to report.";

const boxDetails: Record<Modelo130Box, string> = {
  "01": "Taxable gross income",
  "02": "Deductible expenses, including the flat item when the simplified modality applies",
  "03": "Box 01 minus box 02. This can be negative",
  "04": "20% of box 03 when box 03 is positive, otherwise zero",
  "05": "Positive box 07 amounts from quarters 1 to 3",
  "06": "Withholdings and payments on account since 1 January",
  "07": "Box 04 minus box 05 minus box 06. This can be negative",
  "11": "Farming section. Zero in this estimate",
  "12": "Box 07, or zero when box 07 is negative",
  "13": "Low-income reduction",
  "14": "Box 12 minus box 13. This can be negative",
  "15": "Unused negative results from earlier quarters, never more than box 14",
  "16": "Home-loan deduction. Zero in this estimate",
  "17": "Box 14 minus box 15 minus box 16. When box 14 is negative, this equals box 14",
  "18": "Complementary return. Zero in this estimate",
  "19": "Result of the return",
};

function fieldProps(id: string, hint: string | undefined, error: string | undefined) {
  return {
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy(id, hint, error),
  };
}

function EstimateResult({ estimate }: { estimate: Modelo130Estimate }) {
  const meaning = estimate.box19Meaning === "to-pay" ? "Amount to pay." : "Negative return.";
  return (
    <section id="modelo-130-result" aria-labelledby="modelo-130-result-heading" className="space-y-6">
      <div>
        <Badge variant="brand">Estimate</Badge>
        <h2 id="modelo-130-result-heading" className="mt-3 text-4xl font-semibold tracking-tight text-navy tabular-nums">
          {formatMinor(estimate.amountMinor, estimate.currency)}
        </h2>
        <p className="mt-2 text-lg text-navy">Box 19. {meaning}</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Quarter {estimate.period.quarter} {estimate.period.fiscalYear}, from figures cumulative{" "}
          {formatCalendarDate(estimate.period.cumulativeFrom)} – {formatCalendarDate(estimate.period.cumulativeTo)}. Calculated{" "}
          {formatCalendarDate(estimate.calculatedOn)}. {estimate.jurisdiction}. Nothing here is an official assessment.
        </p>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-navy">Boxes</h3>
        <div className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>Box</Th>
                <Th>What it is</Th>
                <Th numeric>Amount</Th>
              </tr>
            </thead>
            <tbody>
              {modelo130BoxOrder.map((box) => (
                <tr key={box}>
                  <Td>
                    <span className={box === "19" ? "font-semibold text-navy" : undefined}>{box}</span>
                  </Td>
                  <Td>{boxDetails[box]}</Td>
                  <Td numeric>
                    <span className={box === "19" ? "font-semibold text-navy" : undefined}>
                      {formatMinor(estimate.boxes[box], estimate.currency)}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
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
              {rule.pendingLegalBasis ? (
                <p className="mt-3 text-sm font-semibold text-navy">
                  legal basis pending
                  <span className="mt-1 block font-normal leading-6 text-ink">
                    {rule.pendingLegalBasis.reason} Re-check on {formatCalendarDate(rule.pendingLegalBasis.recheckOn)}.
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
                      {source.publisher} · Consulted {formatCalendarDate(source.consultedOn)}
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-navy">Assumptions</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
          {estimate.assumptions.map((assumption) => (
            <li key={assumption}>{assumption}</li>
          ))}
        </ul>
      </div>

      {estimate.missing.length > 0 ? (
        <div>
          <h3 className="text-2xl font-semibold text-navy">Missing information</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
            {estimate.missing.map((item) => (
              <li key={item}>{item}</li>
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
}: {
  quarter: 1 | 2 | 3;
  state: Modelo130ActionState;
}) {
  const filedId = `q${quarter}Filed`;
  const amountId = `q${quarter}Box07`;
  const hint = "A negative box 07 is allowed. It is not added to box 05. Ignored when this quarter was not filed.";
  const error = state.fieldErrors[amountId];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={filedId} label={`Quarter ${quarter}`} error={state.fieldErrors[filedId]}>
        <Select id={filedId} name={filedId} defaultValue="not-filed" {...fieldProps(filedId, undefined, state.fieldErrors[filedId])}>
          <option value="not-filed">Not filed</option>
          <option value="filed">Filed</option>
        </Select>
      </Field>
      <Field id={amountId} label={`Quarter ${quarter} box 07`} hint={hint} error={error}>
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

export function Modelo130Form({ suggestion }: { suggestion: Modelo130FormSuggestion | null }) {
  const [state, action, pending] = useActionState(estimateModelo130Action, idle);
  const [, startTransition] = useTransition();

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
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  const priorHint = "A loss is allowed. With no activity in the previous year, it counts as zero and the 100 EUR reduction applies.";

  return (
    <div className="space-y-8">
      {state.message ? (
        <p id="modelo-130-status" className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.estimate ? <EstimateResult estimate={state.estimate} /> : null}
      {suggestion ? (
        <div className="rounded-card border border-line bg-surface p-5 text-sm leading-6 text-ink">
          <h2 className="text-lg font-semibold text-navy">Proposed from your business movements</h2>
          <p className="mt-2">
            The first three amounts below are filled in from {suggestion.used === 1 ? "1 business movement" : `${suggestion.used} business movements`} of 2026 with VAT details: receipts
            labelled client receipt or other income, payments labelled as an expense or a social contribution, and the income tax your
            clients withheld. All without VAT. You can change every amount.
          </p>
          <p className="mt-2">
            Left out: {suggestion.missingDetails} without VAT details, {suggestion.otherLabel} with another bank label (salary, transfers,
            tax payments, refunds, loans, unlabeled), {suggestion.otherCurrency} in another currency.
          </p>
          <p className="mt-2">
            NEVIO does not know whether an expense is deductible. Remove from the expenses anything that is not, and check the dates:
            these are bank dates, not invoice dates.
          </p>
        </div>
      ) : null}
      <form id="modelo-130-form" onSubmit={onSubmit} className="space-y-5" noValidate>
        <input type="hidden" name="quarter" value="4" />
        <input type="hidden" name="fiscalYear" value="2026" />
        <Field id="income" label="Taxable gross income" hint={amountHint} error={state.fieldErrors.income}>
          <Input id="income" name="income" inputMode="decimal" autoComplete="off" defaultValue={suggestion?.income} {...fieldProps("income", amountHint, state.fieldErrors.income)} />
        </Field>
        <Field
          id="expenses"
          label="Deductible expenses, excluding the flat item"
          hint={amountHint}
          error={state.fieldErrors.expenses}
        >
          <Input id="expenses" name="expenses" inputMode="decimal" autoComplete="off" defaultValue={suggestion?.expenses} {...fieldProps("expenses", amountHint, state.fieldErrors.expenses)} />
        </Field>
        <Field
          id="simplified"
          label="Simplified direct estimation"
          hint="The flat item is calculated only when you answer yes."
          error={state.fieldErrors.simplified}
        >
          <Select id="simplified" name="simplified" defaultValue="no" {...fieldProps("simplified", "The flat item is calculated only when you answer yes.", state.fieldErrors.simplified)}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </Select>
        </Field>
        <Field id="withholdings" label="Withholdings and payments on account" hint={amountHint} error={state.fieldErrors.withholdings}>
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
          <legend className="text-sm font-semibold text-navy">Box 07 of quarters 1 to 3</legend>
          <QuarterFields quarter={1} state={state} />
          <QuarterFields quarter={2} state={state} />
          <QuarterFields quarter={3} state={state} />
        </fieldset>
        <Field
          id="unusedNegativeResults"
          label="Negative results from earlier quarters not yet deducted"
          hint="Enter this as zero or a positive amount. It is capped at box 14."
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
              "Enter this as zero or a positive amount. It is capped at box 14.",
              state.fieldErrors.unusedNegativeResults,
            )}
          />
        </Field>
        <Field id="priorYear" label="Previous year" error={state.fieldErrors.priorYear}>
          <Select id="priorYear" name="priorYear" defaultValue="no-activity" {...fieldProps("priorYear", undefined, state.fieldErrors.priorYear)}>
            <option value="no-activity">No activity in the previous year</option>
            <option value="net-income">Net activity income</option>
          </Select>
        </Field>
        <Field id="priorYearNet" label="Previous-year net activity income" hint={priorHint} error={state.fieldErrors.priorYearNet}>
          <Input id="priorYearNet" name="priorYearNet" inputMode="decimal" autoComplete="off" {...fieldProps("priorYearNet", priorHint, state.fieldErrors.priorYearNet)} />
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Estimating…" : "Estimate Modelo 130"}
        </Button>
      </form>
    </div>
  );
}
