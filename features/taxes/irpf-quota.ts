import { scaleQuotaMinor, type ProgressiveScale } from "@/features/taxes/progressive-scale";

/**
 * The Spanish income tax does not tax the personal allowance away by exempting a slice of income.
 * It taxes the whole base, then subtracts the tax the allowance would have borne at the bottom
 * brackets (Ley 35/2006, art. 56.2 and 63.1.2º). Both halves use the same scale, so the state and
 * the community each compute their own share with their own scale over the same figures.
 */
export function generalQuotaMinor(input: {
  scale: ProgressiveScale;
  /** Base liquidable general, after the deductible contributions and reductions. */
  baseMinor: number;
  /** Mínimo personal y familiar. */
  allowanceMinor: number;
}): number {
  const base = Math.max(0, input.baseMinor);
  const allowance = Math.max(0, Math.min(input.allowanceMinor, base));
  return scaleQuotaMinor(input.scale, base) - scaleQuotaMinor(input.scale, allowance);
}

/**
 * What the taxpayer owes before withholdings, once both halves are added up.
 *
 * Each half uses its own allowance, not only its own scale. A community that sets its own mínimo
 * personal y familiar sets it "para el cálculo del gravamen autonómico": the state half keeps the
 * state amounts whatever the community does. Using one allowance for both halves would misstate
 * the tax of everyone living in the nine communities that set their own.
 */
export function fullQuotaMinor(input: {
  stateScale: ProgressiveScale;
  communityScale: ProgressiveScale;
  baseMinor: number;
  /** Mínimo personal y familiar of the state, which applies to the state half everywhere. */
  stateAllowanceMinor: number;
  /** The community's own mínimo, which applies to its half alone. */
  communityAllowanceMinor: number;
}): { stateMinor: number; communityMinor: number; totalMinor: number } {
  const stateMinor = generalQuotaMinor({
    scale: input.stateScale,
    baseMinor: input.baseMinor,
    allowanceMinor: input.stateAllowanceMinor,
  });
  const communityMinor = generalQuotaMinor({
    scale: input.communityScale,
    baseMinor: input.baseMinor,
    allowanceMinor: input.communityAllowanceMinor,
  });
  return { stateMinor, communityMinor, totalMinor: stateMinor + communityMinor };
}

/**
 * What is left to pay in the yearly return, once the payments already made are counted:
 * the withholdings on invoices and payslips, and the quarterly Modelo 130 instalments.
 * A negative result is a refund.
 */
export function settlementMinor(input: {
  quotaMinor: number;
  withholdingsMinor: number;
  instalmentsMinor: number;
}): { balanceMinor: number; refund: boolean } {
  const balanceMinor = input.quotaMinor - input.withholdingsMinor - input.instalmentsMinor;
  return { balanceMinor, refund: balanceMinor < 0 };
}

/** What the general base could not absorb of the allowance, which then comes off the savings base. */
export function unusedAllowanceMinor(allowanceMinor: number, generalBaseMinor: number): number {
  return Math.max(0, allowanceMinor - Math.max(0, generalBaseMinor));
}

/**
 * The tax on interest, dividends and capital gains. Both halves use the same scale, because no
 * community sets one of its own on savings — but each half subtracts its own leftover allowance,
 * since the state and the community do not grant the same minimum.
 *
 * A taxpayer whose activity earned less than their allowance carries the rest down here, which is
 * why someone with a small activity and some dividends often owes nothing at all.
 */
export function savingsQuotaMinor(input: {
  scale: ProgressiveScale;
  /** Base liquidable del ahorro. */
  baseMinor: number;
  stateUnusedAllowanceMinor: number;
  communityUnusedAllowanceMinor: number;
}): { stateMinor: number; communityMinor: number; totalMinor: number } {
  const half = (unused: number) =>
    generalQuotaMinor({ scale: input.scale, baseMinor: input.baseMinor, allowanceMinor: unused });
  const stateMinor = half(input.stateUnusedAllowanceMinor);
  const communityMinor = half(input.communityUnusedAllowanceMinor);
  return { stateMinor, communityMinor, totalMinor: stateMinor + communityMinor };
}
