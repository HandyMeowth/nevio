import { Card } from "@/components/ui/card";
import type { BusinessPeriodSummary } from "@/features/finance/business-totals";
import type { BusinessInvoiceSummary } from "@/features/finance/invoice-amounts";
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
  invoices,
  message,
}: {
  summary: BusinessPeriodSummary | null;
  invoices: BusinessInvoiceSummary | null;
  message: string | null;
}) {
  const invoiceLines: { label: string; minor: number }[] = invoices
    ? [
        { label: "Receipts without VAT", minor: invoices.inflowBaseMinor },
        { label: "VAT charged", minor: invoices.vatChargedMinor },
        { label: "Income tax withheld by clients", minor: invoices.withholdingMinor },
        { label: "Payments without VAT", minor: invoices.outflowBaseMinor },
        { label: "VAT paid", minor: invoices.vatPaidMinor },
      ]
    : [];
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
      {invoices ? (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-lg font-semibold text-navy">Without VAT, from the details you stated</h3>
          <p className="mt-2 text-sm leading-6 text-ink">
            Movements with VAT details: <span className="font-semibold text-navy tabular-nums">{invoices.completeMovements}</span>
          </p>
          <p className="text-sm leading-6 text-ink">
            Business movements without VAT details: <span className="font-semibold text-navy tabular-nums">{invoices.incompleteMovements}</span>
          </p>
          {invoices.otherCurrencyMovements > 0 ? (
            <p className="text-sm leading-6 text-ink">
              Business movements in another currency, not counted: <span className="font-semibold text-navy tabular-nums">{invoices.otherCurrencyMovements}</span>
            </p>
          ) : null}
          <ul className="mt-3 space-y-1 text-sm leading-6 text-ink">
            {invoiceLines.map((line) => (
              <li key={line.label} className="flex justify-between gap-4">
                <span>{line.label}</span>
                <span className="font-semibold text-navy tabular-nums">{formatMinor(line.minor, "EUR")}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-ink">
            This is an estimate. Each amount is split from the bank amount with the VAT and the withholding you stated on the Transactions page. A movement without those details counts for nothing here. NEVIO does not know whether the VAT you paid is deductible, and the bank date can differ from the invoice date.
          </p>
        </div>
      ) : null}
    </Card>
  );
}
