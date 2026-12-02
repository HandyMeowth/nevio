import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatMinor } from "@/features/finance/money";
import { formatCalendarDate } from "@/features/taxes/calendar";
import { modelo303BoxOrder, modelo303Quarters, type Modelo303Box, type Modelo303Estimate, type Modelo303Meaning } from "@/features/taxes/modelo303";

const boxLabels: Record<Modelo303Box, string> = {
  "01": "Base at 4%",
  "03": "VAT charged at 4%",
  "04": "Base at 10%",
  "06": "VAT charged at 10%",
  "07": "Base at 21%",
  "09": "VAT charged at 21%",
  "27": "Total VAT charged",
  "28": "Base of current purchases",
  "29": "VAT paid on current purchases",
  "45": "Total VAT to deduct",
  "46": "General regime result (27 - 45)",
  "64": "Sum of results",
  "66": "Share for the State",
  "110": "Credits from earlier periods",
  "78": "Credits used in this period",
  "87": "Credits left for later periods",
  "69": "Result",
  "71": "Result of the return",
};

function meaningText(meaning: Modelo303Meaning): string {
  if (meaning === "to-pay") {
    return "Estimated amount to pay";
  }
  if (meaning === "zero") {
    return "Estimated result, nothing to pay";
  }
  if (meaning === "carry-forward") {
    return "Estimated negative result, carried forward to the next period";
  }
  return "Estimated negative result, a refund can be requested in the last period of the year or it is carried forward";
}

/** A plain GET form, so the estimate works without client code. Nothing is saved. */
export function Modelo303Card({
  quarter,
  credits,
  estimate,
  message,
}: {
  quarter: number | null;
  credits: string;
  estimate: Modelo303Estimate | null;
  message: string | null;
}) {
  return (
    <section id="modelo-303" className="scroll-mt-6">
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">Modelo 303</h2>
      <p className="mt-2 text-sm leading-6 text-ink">
        A VAT estimate for one quarter of 2026, from the business movements with the VAT details you stated. Nothing is saved.
      </p>
      <form method="get" action="/taxes#modelo-303" className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end">
        <label className="block text-sm font-medium text-navy" htmlFor="vatQuarter">
          Quarter of 2026
          <Select id="vatQuarter" name="vatQuarter" defaultValue={quarter === null ? "4" : String(quarter)} className="mt-2">
            {modelo303Quarters.map((value) => (
              <option key={value} value={value}>
                Quarter {value}
              </option>
            ))}
          </Select>
        </label>
        <label className="block text-sm font-medium text-navy" htmlFor="vatCredits">
          Credits from earlier periods (box 110)
          <Input id="vatCredits" name="vatCredits" inputMode="decimal" defaultValue={credits === "" ? "0,00" : credits} className="mt-2" />
        </label>
        <Button type="submit" className="bg-sage text-white hover:bg-sage-ink">
          Estimate Modelo 303
        </Button>
      </form>
      {message ? (
        <p className="mt-4 text-sm leading-6 text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {estimate ? (
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-sm font-medium text-muted">
            Estimate · Quarter {estimate.period.quarter} of 2026 · {formatCalendarDate(estimate.period.from)} – {formatCalendarDate(estimate.period.to)}
          </p>
          <p className="mt-2 text-2xl font-semibold text-navy">
            {meaningText(estimate.meaning)}: <span className="tabular-nums">{formatMinor(estimate.boxes["71"], "EUR")}</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-ink">
            Movements used: <span className="font-semibold tabular-nums">{estimate.counts.used}</span>. Left out for missing VAT details:{" "}
            <span className="font-semibold tabular-nums">{estimate.counts.missingDetails}</span>. Left out for another currency:{" "}
            <span className="font-semibold tabular-nums">{estimate.counts.otherCurrency}</span>. Receipts stated as no VAT, in no box:{" "}
            <span className="font-semibold tabular-nums">{formatMinor(estimate.receiptsWithoutVatMinor, "EUR")}</span>.
          </p>
          <ul className="mt-4 space-y-1 text-sm leading-6 text-ink">
            {modelo303BoxOrder.map((box) => (
              <li key={box} className="flex justify-between gap-4">
                <span>
                  <span className="font-semibold text-navy">Box {box}</span> · {boxLabels[box]}
                </span>
                <span className="font-semibold text-navy tabular-nums">{formatMinor(estimate.boxes[box], "EUR")}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-lg font-semibold text-navy">What this estimate assumes</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
            {estimate.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <h3 className="mt-5 text-lg font-semibold text-navy">Rules and sources</h3>
          <ul className="mt-2 space-y-1 text-sm leading-6 text-ink">
            {estimate.rules.map((rule) => (
              <li key={rule.id}>
                {rule.id} · version {rule.version} · {rule.status}
              </li>
            ))}
            {estimate.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} className="underline decoration-line underline-offset-4" rel="noreferrer" target="_blank">
                  {source.title}
                </a>{" "}
                · {source.publisher} · consulted {formatCalendarDate(source.consultedOn)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
    </section>
  );
}
