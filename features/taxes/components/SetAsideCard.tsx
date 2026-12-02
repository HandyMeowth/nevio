import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatMinor } from "@/features/finance/money";
import { formatCalendarDate } from "@/features/taxes/calendar";
import type { SetAsideEstimate } from "@/features/taxes/set-aside";

export function SetAsideCard({ estimate, message }: { estimate: SetAsideEstimate | null; message: string | null }) {
  if (!estimate && !message) {
    return null;
  }
  return (
    <Card className="mt-8 p-5">
      <p className="text-sm font-medium text-muted">Estimate</p>
      <h2 className="mt-1 text-2xl font-semibold text-navy">To set aside</h2>
      {message ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {estimate ? (
        <>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-navy tabular-nums">{formatMinor(estimate.totalMinor, "EUR")}</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink">
            <li className="flex justify-between gap-4">
              <span>
                VAT of quarter {estimate.period.quarter} ({formatCalendarDate(estimate.period.quarterFrom)} – {formatCalendarDate(estimate.period.quarterTo)}): charged{" "}
                {formatMinor(estimate.detail.vatChargedMinor, "EUR")} minus paid {formatMinor(estimate.detail.vatPaidMinor, "EUR")}
              </span>
              <span className="font-semibold text-navy tabular-nums">{formatMinor(estimate.vatMinor, "EUR")}</span>
            </li>
            <li className="flex justify-between gap-4">
              <span>
                Income tax on account since 1 January: {estimate.incomeTaxPercent}% of receipts {formatMinor(estimate.detail.incomeMinor, "EUR")} minus expenses{" "}
                {formatMinor(estimate.detail.expensesMinor, "EUR")}, minus {formatMinor(estimate.detail.withholdingsMinor, "EUR")} already withheld by clients
              </span>
              <span className="font-semibold text-navy tabular-nums">{formatMinor(estimate.incomeTaxMinor, "EUR")}</span>
            </li>
          </ul>
          <p className="mt-4 text-sm leading-6 text-ink">
            A rough figure from the business movements with VAT details. It does not subtract what you already paid for earlier quarters, VAT
            credits or reductions, and it leaves out your monthly social contribution. Business movements without VAT details, left out:{" "}
            <span className="font-semibold tabular-nums">{estimate.missingDetails}</span>.{" "}
            <Link href="/taxes" className="font-semibold text-navy underline decoration-line underline-offset-4">
              See the full estimates
            </Link>
          </p>
        </>
      ) : null}
    </Card>
  );
}
