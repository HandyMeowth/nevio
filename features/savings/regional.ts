import type { SavingsInput } from "@/features/savings/opportunities";
import { estimateAnnualIrpf } from "@/features/taxes/annual-estimate";
import { creditLines, type CreditFacts, type CreditLine } from "@/features/taxes/regional-credits";
import { regionalCreditsOn } from "@/features/taxes/rules/es/regional-credits";
import type { PendingLegalBasis } from "@/features/taxes/rules/types";

export type RegionalCreditsView = {
  community: NonNullable<SavingsInput["community"]>;
  /** The return the amounts were published for. */
  manualYear: number;
  lines: CreditLine[];
  pending: PendingLegalBasis | null;
};

type Input = Pick<SavingsInput, "today" | "suggestion" | "community" | "simplifiedModality" | "household" | "employmentNetMinor" | "members" | "taxpayerBirthYear" | "homeRentMinor">;

/**
 * The community's credits against the year's figures. Null when NEVIO has no list for the community.
 * Without a year estimate the income limits are not judged: a credit is never ruled out on a base NEVIO does not have.
 */
export function regionalCreditsView(input: Input): RegionalCreditsView | null {
  const year = Number(input.today.slice(0, 4));
  const on = `${year}-12-31`;
  const rule = regionalCreditsOn(input.community, on);
  if (!rule || !input.community) {
    return null;
  }
  const s = input.suggestion;
  const result =
    s && s.counts.used > 0
      ? estimateAnnualIrpf({
          community: input.community,
          on,
          activity: { incomeMinor: s.incomeMinor, expensesMinor: s.expensesMinor, simplifiedModality: input.simplifiedModality !== false },
          household: input.household,
          employmentNetMinor: input.employmentNetMinor,
          withholdingsMinor: 0,
          instalmentsMinor: 0,
        })
      : null;
  const estimate = result && result.ok ? result.estimate : null;
  const facts: CreditFacts = {
    age: input.taxpayerBirthYear ? year - input.taxpayerBirthYear : null,
    homeRentMinor: input.homeRentMinor ?? 0,
    newborns: (input.members ?? []).filter((member) => member.relation === "descendant" && member.birthYear === year).length,
    // The larger of the two allowances gives the lower base: a limit rules a credit out only when both readings pass it.
    netBaseMinor: estimate ? estimate.baseMinor + estimate.savingsBaseMinor - Math.max(estimate.allowanceMinor, estimate.stateAllowanceMinor) : null,
    communityQuotaMinor: estimate ? estimate.quota.communityMinor + estimate.savingsQuota.communityMinor : null,
  };
  return {
    community: input.community,
    manualYear: rule.value.manualYear,
    lines: creditLines(rule.value, facts, rule.version),
    pending: rule.pendingLegalBasis ?? null,
  };
}
