import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { overviewMetrics, overviewPeriod } from "@/features/dashboard/metrics";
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

export function PersonalizedOverview({ snapshot }: { snapshot: AccountSnapshot }) {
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

      <section aria-labelledby="position-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="position-heading" className="text-2xl font-semibold text-navy">
            Financial position
          </h2>
          <p className="text-sm text-muted">Period: {overviewPeriod.label}</p>
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {overviewMetrics.map((metric) => (
            <Card key={metric.id} className="p-5">
              <dt className="text-sm font-semibold text-muted">{metric.label}</dt>
              <dd className="mt-3 text-4xl font-semibold tracking-tight text-navy tabular-nums">
                <span aria-hidden="true">—</span>
                <span className="sr-only">No amount</span>
              </dd>
              <p className="mt-3 text-sm text-ink">{metric.detail}</p>
              <p className="mt-2 text-xs font-medium text-muted">
                {metric.kind === "estimate" ? "Estimate · unavailable" : "Actual · empty"}
              </p>
            </Card>
          ))}
        </dl>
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
