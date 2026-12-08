import type { CommunityId } from "@/features/taxes/communities";
import { employmentIncome, type EmploymentIncome } from "@/features/taxes/employment-income";
import { fullQuotaMinor } from "@/features/taxes/irpf-quota";
import { personalAllowanceMinor, type Descendant, type Household } from "@/features/taxes/personal-allowance";
import { allowance2026, stateAllowance2026 } from "@/features/taxes/rules/es/irpf-allowances";
import { communityScale2026 } from "@/features/taxes/rules/es/irpf-community-scales";
import { irpfStateScale2026 } from "@/features/taxes/rules/es/irpf-scales";
import { employmentDeduction2026, filingObligation2026, type EmploymentDeductionValue, type FilingObligationValue } from "@/features/taxes/rules/es/salaried-return";

export const salariedFiscalYear = 2026;

export type SalariedInput = {
  community: CommunityId;
  /** Gross employment income for the year, every payer together. */
  grossMinor: number;
  /** The employee's Social Security contributions. */
  socialMinor: number;
  /** Income tax already withheld from the payslips. */
  withheldMinor: number;
  /** What the second and further payers paid together; 0 with one payer. */
  secondPayersMinor: number;
  birthYear: number | null;
  children: number;
  childrenUnderThree: number;
  /** The other parent also claims the children, so each counts half. */
  childrenShared: boolean;
};

export type SalariedResult = {
  employment: EmploymentIncome;
  baseMinor: number;
  quotaMinor: number;
  deductionMinor: number;
  taxMinor: number;
  withheldMinor: number;
  /** Positive: to pay. Negative: to get back. */
  resultMinor: number;
  mustFile: boolean;
  limitMinor: number;
};

/** The deduction for low employment income, capped by the tax on that income. */
export function employmentDeductionMinor(grossMinor: number, otherIncomeMinor: number, capMinor: number, rule: EmploymentDeductionValue = employmentDeduction2026.value): number {
  if (grossMinor <= 0 || grossMinor >= rule.limitMinor || otherIncomeMinor > rule.otherIncomeLimitMinor) {
    return 0;
  }
  const amount = grossMinor <= rule.fullUpToMinor ? rule.fullMinor : rule.fullMinor - Math.round(((grossMinor - rule.fullUpToMinor) * rule.slopeHundredths) / 100);
  return Math.max(0, Math.min(amount, capMinor));
}

/** Whether an employee with employment income only has to file, and the limit that applies. */
export function filingObligation(grossMinor: number, secondPayersMinor: number, rule: FilingObligationValue = filingObligation2026.value): { mustFile: boolean; limitMinor: number } {
  const limitMinor = secondPayersMinor > rule.secondPayersMinor ? rule.severalPayersMinor : rule.onePayerMinor;
  return { mustFile: grossMinor > limitMinor, limitMinor };
}

/** The Renta of an employee with employment income only, individual return, common regime. */
export function salariedReturn(input: SalariedInput): SalariedResult {
  const employment = employmentIncome({ grossMinor: input.grossMinor, socialMinor: input.socialMinor, otherIncomeMinor: 0 });
  const baseMinor = employment.reducedNetMinor;
  const age = input.birthYear !== null ? salariedFiscalYear - input.birthYear : null;
  const children = Math.max(0, Math.min(20, Math.floor(input.children)));
  const underThree = Math.max(0, Math.min(children, Math.floor(input.childrenUnderThree)));
  const descendants: Descendant[] = Array.from({ length: children }, (_, index) => ({ underThree: index < underThree, shared: input.childrenShared }));
  const household: Household = { over65: age !== null && age > 65, over75: age !== null && age > 75, descendants };
  const quotaMinor = fullQuotaMinor({
    stateScale: irpfStateScale2026.value,
    communityScale: communityScale2026(input.community).value,
    baseMinor,
    stateAllowanceMinor: personalAllowanceMinor(stateAllowance2026.value, household),
    communityAllowanceMinor: personalAllowanceMinor(allowance2026(input.community).value, household),
  }).totalMinor;
  const deductionMinor = employmentDeductionMinor(employment.grossMinor, 0, quotaMinor);
  const taxMinor = quotaMinor - deductionMinor;
  const withheldMinor = Math.max(0, Math.round(input.withheldMinor));
  return {
    employment,
    baseMinor,
    quotaMinor,
    deductionMinor,
    taxMinor,
    withheldMinor,
    resultMinor: taxMinor - withheldMinor,
    ...filingObligation(employment.grossMinor, input.secondPayersMinor),
  };
}
