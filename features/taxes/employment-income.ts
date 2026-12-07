import { employmentIncome2026, type EmploymentIncomeValue } from "@/features/taxes/rules/es/employment-income";

export type EmploymentIncome = {
  grossMinor: number;
  socialMinor: number;
  otherExpensesMinor: number;
  /** Rendimiento neto del trabajo, before the reduction. */
  netMinor: number;
  reductionMinor: number;
  /** The reduction was lost because the other income is above the limit. */
  reductionLost: boolean;
  /** Rendimiento neto reducido: what goes into the general base. */
  reducedNetMinor: number;
};

/**
 * Net employment income for the year, from the withholding certificate: gross pay, less the
 * employee's Social Security contributions, less the flat 2,000 EUR, less the art. 20 reduction.
 * otherIncomeMinor is the income that is not employment, mainly the activity's net income: above
 * 6,500 EUR it removes the reduction. Amounts are in cents, rounded to the cent.
 */
export function employmentIncome(
  input: { grossMinor: number; socialMinor: number; otherIncomeMinor: number },
  rule: EmploymentIncomeValue = employmentIncome2026.value,
): EmploymentIncome {
  const grossMinor = Math.max(0, Math.round(input.grossMinor));
  const socialMinor = Math.min(grossMinor, Math.max(0, Math.round(input.socialMinor)));
  const beforeFlat = grossMinor - socialMinor;
  const otherExpensesMinor = Math.min(rule.otherExpensesMinor, beforeFlat);
  const netMinor = beforeFlat - otherExpensesMinor;

  // The bands read the net before the flat 2,000 EUR: art. 20 refers to the expenses of art. 19.2 a) to e).
  const r = rule.reduction;
  let reductionMinor = 0;
  if (beforeFlat <= r.fullUpToMinor) {
    reductionMinor = r.fullMinor;
  } else if (beforeFlat <= r.firstBandToMinor) {
    reductionMinor = r.fullMinor - Math.round(((beforeFlat - r.fullUpToMinor) * r.firstBandSlope) / 100);
  } else if (beforeFlat <= r.secondBandToMinor) {
    reductionMinor = r.secondBandStartMinor - Math.round(((beforeFlat - r.firstBandToMinor) * r.secondBandSlope) / 100);
  }
  reductionMinor = Math.max(0, reductionMinor);
  const reductionLost = reductionMinor > 0 && input.otherIncomeMinor > rule.otherIncomeLimitMinor;
  if (reductionLost || beforeFlat <= 0) {
    reductionMinor = 0;
  }
  reductionMinor = Math.min(reductionMinor, netMinor);
  return { grossMinor, socialMinor, otherExpensesMinor, netMinor, reductionMinor, reductionLost, reducedNetMinor: netMinor - reductionMinor };
}
