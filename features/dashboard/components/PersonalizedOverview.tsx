import type { ReactNode } from "react";
import Link from "next/link";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { overviewMetrics } from "@/features/dashboard/metrics";
import { formatMinor } from "@/features/finance/money";
import { periodPresets, type ResolvedPeriod } from "@/features/finance/periods";
import type { CurrencyTotals } from "@/features/finance/totals";
import {
  dashboardChecklist,
  jurisdictionNote,
  situationLabel,
  type AccountSnapshot,
} from "@/features/profile/account";
import { countryName, currencyName, registrationLabel, timezoneName } from "@/features/profile/options";

function vatLabel(value: boolean | null): string {
  if (value === true) {
    return "Yes";
  }
  if (value === false) {
    return "No";
  }
  return "Not sure";
}

const periodLabels: Record<(typeof periodPresets)[number], string> = {
  "this-month": "This month",
  "last-month": "Last month",
  "this-quarter": "This quarter",
  "this-year": "This year",
  custom: "Custom range",
};

function amountClass(minor: number): string {
  if (minor < 0) {
    return "text-coral-ink";
  }
  if (minor > 0) {
    return "text-sage-ink";
  }
  return "text-navy";
}

function EmptyAmount() {
  return (
    <dd className="mt-3 text-4xl font-semibold tracking-tight text-navy tabular-nums">
      <span aria-hidden="true">—</span>
      <span className="sr-only">No amount</span>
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
  const checklist = dashboardChecklist({ salaried, selfEmployed });

  return (
    <div className="min-w-0 space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Overview</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Hello, {snapshot.profile.displayName}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">
          {countryName(snapshot.profile.countryOfResidence)} · Tax jurisdiction {countryName(snapshot.profile.taxJurisdiction)} · {situationLabel({ salaried, selfEmployed })}
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">{jurisdictionNote(snapshot.profile.taxJurisdiction)}</p>
      </header>

      {highlight}

      <section aria-labelledby="position-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="position-heading" className="text-2xl font-semibold text-navy">
            Financial position
          </h2>
          <p className="text-sm text-muted">Period: {period.label}</p>
        </div>
        <form method="get" action="/overview" className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field id="period" label="Period">
            <Select id="period" name="period" defaultValue={period.preset}>
              {periodPresets.map((preset) => (
                <option key={preset} value={preset}>
                  {periodLabels[preset]}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="from" label="From" hint="Used when the period is a custom range.">
            <Input id="from" name="from" type="date" defaultValue={period.preset === "custom" ? (period.from ?? "") : ""} />
          </Field>
          <Field id="to" label="To" hint="Used when the period is a custom range.">
            <Input id="to" name="to" type="date" defaultValue={period.preset === "custom" ? (period.to ?? "") : ""} />
          </Field>
          <div className="flex items-end">
            <Button type="submit" className="w-full sm:w-auto">
              Apply
            </Button>
          </div>
        </form>
        {period.message ? (
          <p className="mt-4 text-sm text-danger" role="alert">
            {period.message}
          </p>
        ) : null}
        {totalsMessage ? (
          <p className="mt-4 text-sm text-danger" role="alert">
            {totalsMessage}
          </p>
        ) : null}
        {totals.length > 0 ? (
          <p className="mt-4 text-sm leading-6 text-ink">These totals include suggested categories that are not confirmed.</p>
        ) : null}
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {totals.length > 0 ? (
            <>
              <Card className="p-5">
                <dt className="text-sm font-semibold text-muted">Income</dt>
                <dd className="mt-3 space-y-1">
                  {totals.map((row) => (
                    <p key={row.currency} className={`text-3xl font-semibold tracking-tight tabular-nums ${amountClass(row.incomeMinor)}`}>
                      {formatMinor(row.incomeMinor, row.currency)}
                    </p>
                  ))}
                </dd>
                <p className="mt-3 text-sm text-ink">Signed sum of income labels.</p>
                <p className="mt-2 text-xs font-medium text-muted">Actual · includes suggested categories</p>
              </Card>
              <Card className="p-5">
                <dt className="text-sm font-semibold text-muted">Expenses</dt>
                <dd className="mt-3 space-y-1">
                  {totals.map((row) => (
                    <p key={row.currency} className={`text-3xl font-semibold tracking-tight tabular-nums ${amountClass(row.expensesMinor)}`}>
                      {formatMinor(row.expensesMinor, row.currency)}
                    </p>
                  ))}
                </dd>
                <p className="mt-3 text-sm text-ink">Signed sum of expense labels.</p>
                <p className="mt-2 text-xs font-medium text-muted">Actual · includes suggested categories</p>
              </Card>
              <Card className="p-5">
                <dt className="text-sm font-semibold text-muted">Net cash flow</dt>
                <dd className="mt-3 space-y-1">
                  {totals.map((row) => (
                    <p key={row.currency} className={`text-3xl font-semibold tracking-tight tabular-nums ${amountClass(row.netCashFlowMinor)}`}>
                      {formatMinor(row.netCashFlowMinor, row.currency)}
                    </p>
                  ))}
                </dd>
                <p className="mt-3 text-sm text-ink">All movements in this period, except transfers between your own accounts.</p>
                <p className="mt-2 text-xs font-medium text-muted">Actual · includes suggested categories</p>
              </Card>
            </>
          ) : (
            overviewMetrics
              .filter((metric) => metric.kind === "actual")
              .map((metric) => (
                <Card key={metric.id} className="p-5">
                  <dt className="text-sm font-semibold text-muted">{metric.label}</dt>
                  <EmptyAmount />
                  <p className="mt-3 text-sm text-ink">{totalsMessage || period.message ? "No total for this period." : metric.detail}</p>
                  <p className="mt-2 text-xs font-medium text-muted">Actual · empty</p>
                </Card>
              ))
          )}
          {overviewMetrics
            .filter((metric) => metric.kind === "estimate")
            .map((metric) => (
              <Card key={metric.id} className="p-5">
                <dt className="text-sm font-semibold text-muted">{metric.label}</dt>
                <EmptyAmount />
                <p className="mt-3 text-sm text-ink">{metric.detail}</p>
                {metric.href ? (
                  <Link href={metric.href} className={buttonClassName("primary", "mt-3")}>
                    {metric.href === "/taxes" ? "Open Taxes" : "Open Social Security"}
                  </Link>
                ) : null}
                <p className="mt-2 text-xs font-medium text-muted">Estimate · no amount on this page</p>
              </Card>
            ))}
        </dl>
        {totals.length > 0 ? (
          <Card className="mt-4 p-5">
            <h3 className="text-lg font-semibold text-navy">How the net cash flow adds up</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Bank movements by label. Transfers between your own accounts are left out. None of these is a tax figure.
            </p>
            {totals.map((row) => (
              <dl key={row.currency} className="mt-4 max-w-md space-y-2 text-sm text-ink">
                {[
                  ["Income", row.incomeMinor],
                  ["Expenses", row.expensesMinor],
                  ["Tax and social payments", row.taxSocialMinor],
                  ["Refunds", row.refundsMinor],
                  ["Financing", row.financingMinor],
                  ["Unlabeled", row.uncategorizedMinor],
                ].map(([label, minor]) => (
                  <div key={String(label)} className="flex items-baseline justify-between gap-4">
                    <dt>{label}</dt>
                    <dd className="tabular-nums">{formatMinor(Number(minor), row.currency)}</dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2 font-semibold text-navy">
                  <dt>Net cash flow</dt>
                  <dd className="tabular-nums">{formatMinor(row.netCashFlowMinor, row.currency)}</dd>
                </div>
              </dl>
            ))}
          </Card>
        ) : null}
        {totals.length > 0 ? (
          <Card className="mt-4 p-5">
            <h3 className="text-lg font-semibold text-navy">Unlabeled movements</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-ink">
              {totals.map((row) => (
                <li key={row.currency}>
                  {row.uncategorizedMovements} {row.uncategorizedMovements === 1 ? "movement" : "movements"} · {formatMinor(row.uncategorizedMinor, row.currency)}
                </li>
              ))}
            </ul>
            <Link href="/transactions?uncategorized=1" className={`${buttonClassName("primary", "mt-4 w-full sm:w-auto")}`}>
              Review unlabeled transactions
            </Link>
          </Card>
        ) : null}
      </section>

      <section aria-labelledby="profile-heading" className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 id="profile-heading" className="text-2xl font-semibold text-navy">
            Saved profile
          </h2>
          <dl className="mt-4 space-y-3 text-sm leading-6">
            <div>
              <dt className="font-semibold text-muted">Currency and time zone</dt>
              <dd className="text-navy">
                {currencyName(snapshot.profile.currency)} · {timezoneName(snapshot.profile.timezone)}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-muted">Employment</dt>
              <dd className="text-navy">
                {snapshot.employment
                  ? `${snapshot.employment.employerName ?? "Employer not named"}. Entered gross annual income: ${
                      snapshot.employment.grossAnnualIncome
                        ? `${snapshot.employment.grossAnnualIncome} ${snapshot.employment.currency}`
                        : "not provided"
                    }.`
                  : "No salaried record."}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-muted">Self-employment</dt>
              <dd className="break-words text-navy">
                {snapshot.business
                  ? `${snapshot.business.activityDescription}. Registration: ${registrationLabel(snapshot.business.registrationStatus)}. VAT registered: ${vatLabel(snapshot.business.vatRegistered)}.`
                  : "No self-employment record."}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-muted">
            Entered income is not a calculated total, a tax estimate, or a due date.
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">Next steps</h2>
          <ul className="mt-4 space-y-4">
            {checklist.map((item) => (
              <li key={item.id} className="min-w-0">
                <p className="text-sm font-semibold text-navy">
                  {item.title}{" "}
                  <span className="font-medium text-muted">{item.state === "later" ? "· Later" : item.state === "done" ? "· Saved" : "· Open"}</span>
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">{item.detail}</p>
                {item.href ? (
                  <Link href={item.href} className="mt-1 inline-flex text-sm font-semibold text-navy underline decoration-line underline-offset-4">
                    {item.linkLabel ?? "Edit"}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/settings/profile" className={buttonClassName("secondary")}>
          Profile settings
        </Link>
        <Link href="/settings/professional" className={buttonClassName("secondary")}>
          Professional details
        </Link>
      </div>
    </div>
  );
}
