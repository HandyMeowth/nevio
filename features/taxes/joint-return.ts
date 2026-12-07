import type { CommunityId } from "@/features/taxes/communities";
import { applyCredits, type CreditsInput } from "@/features/taxes/credits";
import { fullQuotaMinor, savingsQuotaMinor, unusedAllowanceMinor } from "@/features/taxes/irpf-quota";
import { personalAllowanceMinor, type Household } from "@/features/taxes/personal-allowance";
import { allowance2026, stateAllowance2026 } from "@/features/taxes/rules/es/irpf-allowances";
import { communityScale2026 } from "@/features/taxes/rules/es/irpf-community-scales";
import { irpfStateScale2026 } from "@/features/taxes/rules/es/irpf-scales";
import { savingsScale2026 } from "@/features/taxes/rules/es/savings-scale";
import { taxCredits2026 } from "@/features/taxes/rules/es/tax-credits";

/** The tax of one return, before withholdings: both bases, both halves, the credits. */
export function returnTaxMinor(input: {
  community: CommunityId;
  generalBaseMinor: number;
  savingsBaseMinor: number;
  household: Household;
  credits?: CreditsInput;
}): number {
  const general = Math.max(0, input.generalBaseMinor);
  const savings = Math.max(0, input.savingsBaseMinor);
  const stateAllowance = personalAllowanceMinor(stateAllowance2026.value, input.household);
  const communityAllowance = personalAllowanceMinor(allowance2026(input.community).value, input.household);
  const quota = fullQuotaMinor({
    stateScale: irpfStateScale2026.value,
    communityScale: communityScale2026(input.community).value,
    baseMinor: general,
    stateAllowanceMinor: stateAllowance,
    communityAllowanceMinor: communityAllowance,
  });
  const savingsQuota = savingsQuotaMinor({
    scale: savingsScale2026.value,
    baseMinor: savings,
    stateUnusedAllowanceMinor: unusedAllowanceMinor(stateAllowance, general),
    communityUnusedAllowanceMinor: unusedAllowanceMinor(communityAllowance, general),
  });
  const total = quota.totalMinor + savingsQuota.totalMinor;
  return total - applyCredits(total, general + savings, input.credits).totalMinor;
}

export type JointComparison = {
  /** The person's return and the spouse's, each on their own. */
  individualMinor: number;
  jointMinor: number;
  /** Positive when the joint return costs less. */
  jointSavingMinor: number;
  better: "joint" | "individual" | "same";
};

/**
 * Two individual returns against one joint return, for a married couple (art. 84 Ley IRPF).
 * Joint: both incomes together, less 3,400 EUR, with one personal allowance for the couple and the
 * children counted in full. Individual: each their own allowance, the children split as recorded.
 * The withholdings and instalments are the same either way, so only the tax is compared.
 */
export function compareJointReturn(input: {
  community: CommunityId;
  person: { generalBaseMinor: number; savingsBaseMinor: number };
  spouse: { generalBaseMinor: number; savingsBaseMinor: number };
  household: Household;
  credits?: CreditsInput;
}): JointComparison {
  const personTax = returnTaxMinor({ community: input.community, ...input.person, household: input.household, credits: input.credits });
  // The spouse keeps their own personal allowance and the same share of the children.
  const spouseTax = returnTaxMinor({
    community: input.community,
    ...input.spouse,
    household: { descendants: input.household.descendants, ascendants: input.household.ascendants },
  });
  const reduction = taxCredits2026.value.jointReductionMinor;
  const general = input.person.generalBaseMinor + input.spouse.generalBaseMinor;
  // The reduction comes off the general base first, then what is left off the savings base.
  const fromGeneral = Math.min(reduction, Math.max(0, general));
  const jointGeneral = general - fromGeneral;
  const jointSavings = Math.max(0, input.person.savingsBaseMinor + input.spouse.savingsBaseMinor - (reduction - fromGeneral));
  const household: Household = {
    ...input.household,
    descendants: input.household.descendants?.map((child) => ({ ...child, shared: false })),
  };
  const jointMinor = returnTaxMinor({ community: input.community, generalBaseMinor: jointGeneral, savingsBaseMinor: jointSavings, household, credits: input.credits });
  const individualMinor = personTax + spouseTax;
  const jointSavingMinor = individualMinor - jointMinor;
  return { individualMinor, jointMinor, jointSavingMinor, better: jointSavingMinor > 0 ? "joint" : jointSavingMinor < 0 ? "individual" : "same" };
}
