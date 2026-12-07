import { estimateModelo130, type Modelo130Estimate } from "@/features/taxes/modelo130";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { deadlinesForYear } from "@/features/taxes/calendar";

/** The quarter a date falls in, from 1 to 4. */
export function quarterOf(date: string): 1 | 2 | 3 | 4 {
  const month = Number(date.slice(5, 7));
  return month <= 3 ? 1 : month <= 6 ? 2 : month <= 9 ? 3 : 4;
}

/**
 * The Modelo 130 the summary shows before the form is opened: the suggested figures, nothing paid
 * in quarters 1 to 3, and no activity the year before. `simplifiedModality` is the profile answer.
 * Null when there is nothing to suggest or the period is not supported.
 */
export function defaultModelo130(
  suggestion: Modelo130Suggestion | null,
  quarter: number,
  calculatedOn: string,
  /** Required on purpose: a silent default once made the public demo compute a tax the app does not. */
  simplifiedModality: boolean,
): Modelo130Estimate | null {
  if (!suggestion || suggestion.counts.used === 0) {
    return null;
  }
  const result = estimateModelo130({
    quarter,
    fiscalYear: 2026,
    incomeMinor: suggestion.incomeMinor,
    deductibleExpensesMinor: suggestion.expensesMinor,
    simplifiedModality,
    withholdingsMinor: suggestion.withholdingsMinor,
    earlierBox07: [{ filed: false }, { filed: false }, { filed: false }],
    unusedNegativeResultsMinor: 0,
    priorYear: { kind: "no-activity" },
    calculatedOn,
  });
  return result.ok ? result.estimate : null;
}

/** The last day to file the quarter's Modelo 130 and 303, which share their windows. */
export function quarterDueOn(year: number, quarter: number): string | null {
  return deadlinesForYear(year).find((item) => item.model === "130" && item.period.quarter === quarter)?.dueOn ?? null;
}
