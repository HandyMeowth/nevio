import type { Opportunity, OpportunityId, SavingsInput } from "@/features/savings/opportunities";
import { estimateAnnualIrpf } from "@/features/taxes/annual-estimate";
import { creditLines, creditsWithFigureMinor, type CreditFacts, type CreditLine } from "@/features/taxes/regional-credits";
import { regionalCreditsOn } from "@/features/taxes/rules/es/regional-credits";
import type { PendingLegalBasis } from "@/features/taxes/rules/types";

export type RegionalCreditsView = {
  community: NonNullable<SavingsInput["community"]>;
  /** The return the amounts were published for. */
  manualYear: number;
  lines: CreditLine[];
  pending: PendingLegalBasis | null;
};

/** The cards for single regional credits, from before NEVIO listed every credit of every community. */
const cardsTheListReplaces: ReadonlySet<OpportunityId> = new Set(["regional-rent", "regional-self-employment", "regional-birth"]);

/**
 * One place for each regional credit. With the community's full list on the screen, the cards for the same
 * credits are left out, and the amounts the list works out are counted once, through `regionalMinor`.
 * Without a list (a year whose credits are not in yet) the cards stay as they are.
 */
export function savingsWithRegionalList(opportunities: readonly Opportunity[], regional: RegionalCreditsView | null): { opportunities: Opportunity[]; regionalMinor: number } {
  if (!regional) {
    return { opportunities: [...opportunities], regionalMinor: 0 };
  }
  return { opportunities: opportunities.filter((item) => !cardsTheListReplaces.has(item.id)), regionalMinor: creditsWithFigureMinor(regional.lines) };
}

type Input = Pick<SavingsInput, "today" | "suggestion" | "community" | "simplifiedModality" | "household" | "employmentNetMinor" | "members" | "taxpayerBirthYear" | "homeRentMinor" | "registrationStartDate">;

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
  const children = (input.members ?? []).filter((member) => member.relation === "descendant");
  const facts: CreditFacts = {
    age: input.taxpayerBirthYear ? year - input.taxpayerBirthYear : null,
    homeRentMinor: input.homeRentMinor ?? 0,
    newborns: children.filter((member) => member.birthYear === year).length,
    recentChildren: children.filter((member) => member.birthYear !== null && member.birthYear !== undefined && member.birthYear >= year - 2 && member.birthYear <= year).length,
    registeredThisYear: Boolean(input.registrationStartDate?.startsWith(String(year))),
    // The larger of the two allowances gives the lower base: a limit rules a credit out only when both readings pass it.
    netBaseMinor: estimate ? estimate.baseMinor + estimate.savingsBaseMinor - Math.max(estimate.allowanceMinor, estimate.stateAllowanceMinor) : null,
    grossBaseMinor: estimate ? estimate.baseMinor + estimate.savingsBaseMinor : null,
  };
  return {
    community: input.community,
    manualYear: rule.value.manualYear,
    lines: creditLines(rule.value, facts, rule.version),
    pending: rule.pendingLegalBasis ?? null,
  };
}
