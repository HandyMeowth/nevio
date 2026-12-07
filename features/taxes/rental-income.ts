import { rentalIncome2026, type RentalIncomeValue } from "@/features/taxes/rules/es/rental-income";

export type RentalReduction = keyof RentalIncomeValue["reductions"] | "none";

export type RentalInput = {
  rentMinor: number;
  /** Loan interest and repairs: capped at the rent. */
  interestAndRepairsMinor: number;
  /** IBI, community fees, insurance, utilities paid by the owner, agency fees and the like. */
  otherExpensesMinor: number;
  /** Cost of the home with its purchase costs, or its cadastral value if higher. */
  amortisationBaseMinor: number;
  /** Share of the building in that value, land excluded, from the IBI receipt (construction / total). */
  buildingPercent: number;
  reduction: RentalReduction;
};

export type RentalResult = {
  amortisationMinor: number;
  cappedInterestMinor: number;
  netMinor: number;
  reductionMinor: number;
  reducedNetMinor: number;
};

export function rentalNetIncome(input: RentalInput, rule: RentalIncomeValue = rentalIncome2026.value): RentalResult {
  const rent = Math.max(0, input.rentMinor);
  const amortisationMinor = Math.round((Math.max(0, input.amortisationBaseMinor) * Math.min(100, Math.max(0, input.buildingPercent)) * rule.amortisationPercent) / 10_000);
  const cappedInterestMinor = Math.min(Math.max(0, input.interestAndRepairsMinor), rent);
  const netMinor = rent - cappedInterestMinor - Math.max(0, input.otherExpensesMinor) - amortisationMinor;
  const percent = input.reduction === "none" ? 0 : rule.reductions[input.reduction];
  const reductionMinor = netMinor > 0 ? Math.round((netMinor * percent) / 100) : 0;
  return { amortisationMinor, cappedInterestMinor, netMinor, reductionMinor, reducedNetMinor: netMinor - reductionMinor };
}
