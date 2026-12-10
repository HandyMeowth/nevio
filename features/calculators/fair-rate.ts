import { estimateReta } from "@/features/social-security/reta";
import { estimateAnnualIrpf } from "@/features/taxes/annual-estimate";
import type { CommunityId } from "@/features/taxes/communities";

export type FairRateInput = {
  /** What you want left each month once income tax and the self-employed contribution are paid, in cents. */
  targetNetMonthlyMinor: number;
  /** Business expenses a month, without VAT and without the self-employed contribution, in cents. */
  monthlyExpensesMinor: number;
  community: CommunityId;
  /** Hours you can really invoice in a week: client work only. */
  billableHoursPerWeek: number;
  /** Weeks a year with no invoicing: holidays, public holidays, illness. */
  weeksOff: number;
  calculatedOn: string;
};

export type FairRate = {
  /** To invoice in the year, without VAT, in cents. */
  yearlyRevenueMinor: number;
  monthlyRevenueMinor: number;
  hourlyMinor: number;
  /** Eight invoiced hours. */
  dailyMinor: number;
  billableHours: number;
  /** Where the year's revenue goes. The four add up to the revenue. */
  split: { netMinor: number; incomeTaxMinor: number; contributionMinor: number; expensesMinor: number };
};

export type FairRateResult = { ok: true; rate: FairRate } | { ok: false; reason: "input" | "rules" | "tooHigh" };

type Year = { netMinor: number; incomeTaxMinor: number; contributionMinor: number };

/** One year at a given revenue: the contribution by its income bracket, then income tax on what is left. */
function yearAt(revenueMinor: number, expensesMinor: number, input: FairRateInput): Year | null {
  const beforeContribution = Math.max(0, revenueMinor - expensesMinor);
  const reta = estimateReta({ year: 2026, netIncomeMinor: beforeContribution, contributionsMinor: 0, companyPartner: false, calculatedOn: input.calculatedOn });
  if (!reta.ok) return null;
  const contributionMinor = reta.estimate.minimumContributionMinor * 12;
  const irpf = estimateAnnualIrpf({
    community: input.community,
    on: "2026-12-31",
    activity: { incomeMinor: revenueMinor, expensesMinor: expensesMinor + contributionMinor, simplifiedModality: true },
    withholdingsMinor: 0,
    instalmentsMinor: 0,
  });
  if (!irpf.ok) return null;
  const incomeTaxMinor = Math.max(0, irpf.estimate.balanceMinor);
  return { netMinor: revenueMinor - expensesMinor - contributionMinor - incomeTaxMinor, incomeTaxMinor, contributionMinor };
}

const ceilingMinor = 1_000_000_00;

/**
 * The lowest rate that leaves the monthly amount you want, with the 2026 rules NEVIO already uses:
 * the contribution of your income bracket (its lowest base) and the income tax of your community,
 * in simplified direct estimation, for one person with no other income. VAT is left out: you add it
 * to the invoice and pass it on.
 */
export function fairRate(input: FairRateInput): FairRateResult {
  const whole = (value: number) => Number.isFinite(value) && value >= 0;
  if (!whole(input.targetNetMonthlyMinor) || input.targetNetMonthlyMinor <= 0 || !whole(input.monthlyExpensesMinor)) return { ok: false, reason: "input" };
  const weeks = 52 - input.weeksOff;
  const billableHours = Math.round(input.billableHoursPerWeek * weeks);
  if (!(input.billableHoursPerWeek > 0) || input.billableHoursPerWeek > 80 || !(weeks > 0) || input.weeksOff < 0) return { ok: false, reason: "input" };

  const target = Math.round(input.targetNetMonthlyMinor) * 12;
  const expenses = Math.round(input.monthlyExpensesMinor) * 12;
  const top = yearAt(ceilingMinor, expenses, input);
  if (!top) return { ok: false, reason: "rules" };
  if (top.netMinor < target) return { ok: false, reason: "tooHigh" };

  // The take-home grows with the revenue, so a bisection finds the lowest revenue that reaches it.
  let low = 0;
  let high = ceilingMinor;
  while (high - low > 100) {
    const middle = Math.floor((low + high) / 2);
    const year = yearAt(middle, expenses, input);
    if (!year) return { ok: false, reason: "rules" };
    if (year.netMinor >= target) high = middle;
    else low = middle;
  }
  const revenue = Math.ceil(high / 100) * 100;
  const year = yearAt(revenue, expenses, input);
  if (!year) return { ok: false, reason: "rules" };
  const hourlyMinor = Math.ceil(revenue / billableHours);
  return {
    ok: true,
    rate: {
      yearlyRevenueMinor: revenue,
      monthlyRevenueMinor: Math.round(revenue / 12),
      hourlyMinor,
      dailyMinor: hourlyMinor * 8,
      billableHours,
      split: { netMinor: year.netMinor, incomeTaxMinor: year.incomeTaxMinor, contributionMinor: year.contributionMinor, expensesMinor: expenses },
    },
  };
}
