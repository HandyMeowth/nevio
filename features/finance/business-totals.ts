import { totalsByCurrency, type CurrencyTotals, type TotalSourceLine } from "@/features/finance/totals";

export const businessTotalsPeriod = {
  from: "2026-01-01",
  to: "2026-12-31",
} as const;

export type BusinessPeriodSummary = {
  from: typeof businessTotalsPeriod.from;
  to: typeof businessTotalsPeriod.to;
  currencies: CurrencyTotals[];
  businessMovements: number;
  unreviewedMovements: number;
};

export function summarizeBusinessTotals(
  lines: readonly TotalSourceLine[],
  unreviewedMovements: number,
): BusinessPeriodSummary | null {
  if (!Number.isSafeInteger(unreviewedMovements) || unreviewedMovements < 0) {
    return null;
  }
  const currencies = totalsByCurrency(lines);
  if (!currencies) {
    return null;
  }
  let businessMovements = 0;
  for (const line of lines) {
    const next = businessMovements + line.movements;
    if (!Number.isSafeInteger(next)) {
      return null;
    }
    businessMovements = next;
  }
  return {
    from: businessTotalsPeriod.from,
    to: businessTotalsPeriod.to,
    currencies,
    businessMovements,
    unreviewedMovements,
  };
}
