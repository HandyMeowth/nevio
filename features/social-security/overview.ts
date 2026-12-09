import { contributionOfBase, estimateReta, type RetaEstimate } from "@/features/social-security/reta";
import type { Modelo130Suggestion } from "@/features/taxes/modelo130-suggestion";
import { retaBracketsRegistry, retaBracketsSubject, type RetaIncomeBound } from "@/features/taxes/rules/es/reta-brackets";

export type RetaScaleStep = {
  table: "reduced" | "general";
  bracket: number;
  /** Lowest monthly income of the bracket, in cents. Zero for the first one. */
  fromMinor: number;
  /** Highest monthly income, or null for the last bracket. */
  toMinor: number | null;
  minimumContributionMinor: number;
};

function edges(income: RetaIncomeBound): { from: number; to: number | null } {
  switch (income.kind) {
    case "up-to":
      return { from: 0, to: income.minor };
    case "over-up-to":
      return { from: income.overMinor, to: income.upToMinor };
    case "over-under":
      return { from: income.overMinor, to: income.underMinor };
    case "from-up-to":
      return { from: income.fromMinor, to: income.upToMinor };
    case "over":
      return { from: income.overMinor, to: null };
  }
}

/**
 * The year's RETA from the business movements: their net result, with the contributions paid.
 * Same defaults as the form: not a company partner. Null when there is nothing to go on.
 */
export function retaFromMovements(suggestion: Modelo130Suggestion | null, calculatedOn: string): RetaEstimate | null {
  if (!suggestion || suggestion.counts.used === 0) {
    return null;
  }
  const result = estimateReta({
    year: 2026,
    netIncomeMinor: suggestion.incomeMinor - suggestion.expensesMinor,
    contributionsMinor: suggestion.contributionsMinor,
    companyPartner: false,
    calculatedOn,
  });
  return result.ok ? result.estimate : null;
}

/**
 * Every 2026 bracket with its lowest monthly contribution, for the scale on the page.
 *
 * The lookup date is fixed on purpose. Both callers only ask for the scale once `estimateReta`
 * has returned an estimate, and that function refuses any fiscal year other than 2026, so the
 * scale is never shown next to figures of another year. Call this somewhere without that guard
 * and the fixed date becomes a silently stale scale: pass the day in instead.
 */
export function retaScale(rateHundredthsOfPercent: number): RetaScaleStep[] {
  const rule = retaBracketsRegistry.applicable(retaBracketsSubject, "2026-12-31");
  if (!rule) {
    return [];
  }
  return rule.value.brackets.map((bracket) => {
    const { from, to } = edges(bracket.income);
    return {
      table: bracket.table,
      bracket: bracket.bracket,
      fromMinor: from,
      toMinor: to,
      minimumContributionMinor: contributionOfBase(bracket.minimumBaseMinor, rateHundredthsOfPercent) ?? 0,
    };
  });
}
