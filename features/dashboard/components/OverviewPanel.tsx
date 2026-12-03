import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { overviewMetrics, overviewPeriod } from "@/features/dashboard/metrics";

export function OverviewPanel() {
  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Overview</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">Financial position</h1>
        <p className="mt-3 text-lg text-muted">
          Period: {overviewPeriod.label}. Actual amounts and estimates will be labeled separately. Neither is available.
        </p>
      </header>

      <section aria-labelledby="position-heading">
        <h2 id="position-heading" className="sr-only">
          Empty position
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {overviewMetrics.map((metric) => (
            <Card key={metric.id} className="p-5">
              <dt className="text-sm font-semibold text-muted">{metric.label}</dt>
              <dd className="mt-3 text-4xl font-extrabold tracking-tight text-navy tabular-nums">
                <span aria-hidden="true">—</span>
                <span className="sr-only">No amount</span>
              </dd>
              <p className="mt-3 text-sm text-ink">{metric.detail}</p>
              {metric.href ? (
                <Link href={metric.href} className={buttonClassName("primary", "mt-3")}>
                  {metric.href === "/taxes" ? "Open Taxes" : "Open Social Security"}
                </Link>
              ) : null}
              <p className="mt-2 text-xs font-medium text-muted">
                {metric.kind === "estimate" ? "Estimate · no amount on this page" : "Actual · empty"}
              </p>
            </Card>
          ))}
        </dl>
      </section>

      <section aria-labelledby="attention-heading" className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 id="attention-heading" className="text-2xl font-semibold text-navy">
            Needs attention
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">No alerts. Obligations, documents, and payments are not tracked yet.</p>
        </Card>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">Recent records</h2>
          <p className="mt-3 text-sm leading-6 text-muted">No transactions on this screen. Bank CSV import is on Transactions. Document upload is a later sprint.</p>
        </Card>
      </section>
    </div>
  );
}
