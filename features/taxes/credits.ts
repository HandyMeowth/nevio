import { taxCredits2026, type TaxCreditsValue } from "@/features/taxes/rules/es/tax-credits";

export type CreditsInput = {
  donationsMinor?: number | null;
  donationsRecurring?: boolean;
  /** State family credits the person meets: paid even beyond the tax. */
  familyMinor?: number | null;
  /** The community's own credits the person meets: never below a zero tax. */
  regionalMinor?: number | null;
};

export type AppliedCredits = {
  donationsMinor: number;
  regionalMinor: number;
  familyMinor: number;
  /** What came off the tax in total. */
  totalMinor: number;
};

/** The donation credit on gifts limited to 10% of the base liquidable. */
export function donationCreditMinor(
  donationsMinor: number,
  recurring: boolean,
  baseLiquidableMinor: number,
  rule: TaxCreditsValue = taxCredits2026.value,
): number {
  const d = rule.donations;
  const counted = Math.max(0, Math.min(donationsMinor, Math.floor((Math.max(0, baseLiquidableMinor) * d.baseLimitPercent) / 100)));
  const first = Math.min(counted, d.firstTrancheMinor);
  const rest = counted - first;
  return Math.round((first * d.firstPercent) / 100 + (rest * (recurring ? d.recurringPercent : d.restPercent)) / 100);
}

/**
 * The credits applied to the tax. Donations and the community's credits stop at a zero tax;
 * the state family credits come off whatever is left, so they can turn into a refund.
 */
export function applyCredits(quotaMinor: number, baseLiquidableMinor: number, input: CreditsInput | undefined): AppliedCredits {
  const quota = Math.max(0, quotaMinor);
  const donationsWanted = input?.donationsMinor ? donationCreditMinor(input.donationsMinor, Boolean(input.donationsRecurring), baseLiquidableMinor) : 0;
  const donationsMinor = Math.min(quota, donationsWanted);
  const regionalMinor = Math.min(quota - donationsMinor, Math.max(0, input?.regionalMinor ?? 0));
  const familyMinor = Math.max(0, input?.familyMinor ?? 0);
  return { donationsMinor, regionalMinor, familyMinor, totalMinor: donationsMinor + regionalMinor + familyMinor };
}
