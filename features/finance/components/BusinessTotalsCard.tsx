import { Card } from "@/components/ui/card";
import type { BusinessPeriodSummary } from "@/features/finance/business-totals";
import { formatCalendarDate } from "@/features/finance/format";
import { formatMinor } from "@/features/finance/money";

const outflowLines: { label: string; key: "expensesMinor" | "taxSocialMinor" | "financingMinor" | "uncategorizedMinor" }[] = [
  { label: "Expenses", key: "expensesMinor" },
  { label: "Tax or social payments", key: "taxSocialMinor" },
  { label: "Financing", key: "financingMinor" },
  { label: "Uncategorized", key: "uncategorizedMinor" },
];

export function BusinessTotalsCard({
  summary,
  message,
}: {
  summary: BusinessPeriodSummary | null;
  message: string | null;
}) {
  return (
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">Business movements in 2026</h2>
      <p className="mt-2 text-sm text-muted">
        {formatCalendarDate("2026-01-01")} – {formatCalendarDate("2026-12-31")}
      </p>
      {message ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {summary ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm leading-6 text-ink">
            Business movements: <span className="font-semibold text-navy tabular-nums">{summary.businessMovements}</span>
          </p>
          <p className="text-sm leading-6 text-ink">
            Not reviewed in this period: <span className="font-semibold text-navy tabular-nums">{summary.unreviewedMovements}</span>
          </p>
          {summary.currencies.length === 0 ? (
            <p className="text-sm leading-6 text-ink">No business movements in this period.</p>
          ) : (
            summary.currencies.map((row) => (
              <div key={row.currency} className="space-y-3">
                <h3 className="text-lg font-semibold text-navy">{row.currency}</h3>
                <p className="text-sm leading-6 text-ink">
                  Business inflows:{" "}
                  <span className="font-semibold text-navy tabular-nums">{formatMinor(row.incomeMinor, row.currency)}</span>
                </p>
                <div>
                  <h4 className="text-sm font-semibold text-navy">Business outflows by category type</h4>
                  <ul className="mt-2 space-y-1 text-sm leading-6 text-ink">
                    {outflowLines.map((line) => (
                      <li key={line.key} className="flex justify-between gap-4">
                        <span>{line.label}</span>
                        <span className="font-semibold text-navy tabular-nums">{formatMinor(row[line.key], row.currency)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-sm leading-6 text-ink">
                  Refunds: <span className="font-semibold text-navy tabular-nums">{formatMinor(row.refundsMinor, row.currency)}</span>
                </p>
              </div>
            ))
          )}
        </div>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-ink">
        These totals come from bank movements you marked as business. They include VAT and follow the bank dates. Modelo 130 is calculated without VAT. NEVIO does not fill in the form for you.
      </p>
    </Card>
  );
}
