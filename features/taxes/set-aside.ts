import type { BusinessInvoiceRow } from "@/features/finance/invoice-amounts";
import { estimateModelo303, isModelo303Quarter, modelo303Period, type Modelo303Quarter } from "@/features/taxes/modelo303";
import { suggestModelo130 } from "@/features/taxes/modelo130-suggestion";
import { modelo130PercentageRegistry, modelo130PercentageSubject } from "@/features/taxes/rules/es/modelo-130-percentage";

type Row = BusinessInvoiceRow & { category: string };

export type SetAsideEstimate = {
  kind: "estimate";
  currency: "EUR";
  period: { year: 2026; quarter: Modelo303Quarter; quarterFrom: string; quarterTo: string; yearFrom: "2026-01-01"; yearTo: string };
  /** VAT charged minus VAT paid in the quarter, or zero when that is negative. */
  vatMinor: number;
  /** The percentage of (receipts - expenses) since 1 January, minus withholdings, or zero when that is negative. */
  incomeTaxMinor: number;
  incomeTaxPercent: number;
  totalMinor: number;
  detail: {
    vatChargedMinor: number;
    vatPaidMinor: number;
    incomeMinor: number;
    expensesMinor: number;
    withholdingsMinor: number;
  };
  /** Business movements left out because a VAT detail is missing, in the year to date. */
  missingDetails: number;
};

/** The quarter of 2026 a date falls in, or null for another year. */
export function quarterOf2026(isoDate: string): Modelo303Quarter | null {
  const match = /^2026-(\d{2})-\d{2}$/.exec(isoDate);
  if (!match) {
    return null;
  }
  const quarter = Math.ceil(Number(match[1]) / 3);
  return isModelo303Quarter(quarter) ? quarter : null;
}

export function setAsidePeriods(today: string): { quarter: Modelo303Quarter; quarterPeriod: { from: string; to: string }; yearPeriod: { from: "2026-01-01"; to: string } } | null {
  const quarter = quarterOf2026(today);
  if (quarter === null) {
    return null;
  }
  const quarterPeriod = modelo303Period(quarter);
  return { quarter, quarterPeriod, yearPeriod: { from: "2026-01-01", to: quarterPeriod.to } };
}

/**
 * A prudent amount to keep aside for the next quarterly returns, from the business movements with VAT details.
 * It is not a return: payments already made for earlier quarters, credits and reductions are not subtracted.
 *
 * It also leaves out, on purpose, the flat item for hard-to-document expenses of simplified direct
 * estimation, which the Modelo 130 does apply. The reserve is therefore higher than the payment on
 * account, never lower, which is the safe direction for someone putting money aside. Do not "fix"
 * this by adding the flat item without also deciding how the figure is named: calling it the payment
 * on account while it is computed this way is what once made two public pages disagree by 384 EUR.
 */
export function estimateSetAside(input: { today: string; quarterRows: readonly Row[]; yearRows: readonly Row[] }): SetAsideEstimate | null {
  const periods = setAsidePeriods(input.today);
  if (!periods) {
    return null;
  }
  const vat = estimateModelo303({
    year: 2026,
    quarter: periods.quarter,
    rows: input.quarterRows,
    earlierCreditsMinor: 0,
    calculatedOn: input.today,
  });
  const figures = suggestModelo130(input.yearRows);
  const percentage = modelo130PercentageRegistry.applicable(modelo130PercentageSubject, periods.quarterPeriod.to);
  if (!vat.ok || !figures || !percentage || percentage.value.kind !== "single" || percentage.status === "draft") {
    return null;
  }
  const percent = percentage.value.percent;
  const net = figures.incomeMinor - figures.expensesMinor;
  // Whole cents, half up. The product stays far below the safe-integer limit for amounts read from the database.
  const onNet = net > 0 ? Math.floor((net * percent + 50) / 100) : 0;
  const incomeTaxMinor = Math.max(onNet - figures.withholdingsMinor, 0);
  const vatMinor = Math.max(vat.estimate.boxes["46"], 0);
  const totalMinor = vatMinor + incomeTaxMinor;
  if (![onNet, incomeTaxMinor, vatMinor, totalMinor].every((value) => Number.isSafeInteger(value))) {
    return null;
  }
  return {
    kind: "estimate",
    currency: "EUR",
    period: {
      year: 2026,
      quarter: periods.quarter,
      quarterFrom: periods.quarterPeriod.from,
      quarterTo: periods.quarterPeriod.to,
      yearFrom: "2026-01-01",
      yearTo: periods.quarterPeriod.to,
    },
    vatMinor,
    incomeTaxMinor,
    incomeTaxPercent: percent,
    totalMinor,
    detail: {
      vatChargedMinor: vat.estimate.boxes["27"],
      vatPaidMinor: vat.estimate.boxes["45"],
      incomeMinor: figures.incomeMinor,
      expensesMinor: figures.expensesMinor,
      withholdingsMinor: figures.withholdingsMinor,
    },
    missingDetails: figures.counts.missingDetails,
  };
}
