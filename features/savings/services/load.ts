import "server-only";

import { readYearMovements } from "@/features/finance/services/store";
import { readAnnualEntries } from "@/features/profile/services/annual-entries-store";
import { readTaxSituation } from "@/features/profile/services/tax-situation-store";
import { savingsOpportunities, type Opportunity, type SavingsInput } from "@/features/savings/opportunities";
import { regionalCreditsView, savingsWithRegionalList, type RegionalCreditsView } from "@/features/savings/regional";
import { yearEndBase, type YearEndBase } from "@/features/savings/year-end";
import { householdOfRecords } from "@/features/taxes/household";
import { readYearSuggestion } from "@/features/taxes/services/year-suggestion";
import type { AccountSnapshot } from "@/features/profile/account";
import type { SessionContext } from "@/lib/auth/session";

/** The user's savings opportunities for the year, read the same way by the Savings screen and the overview. */
export async function loadSavings(
  context: SessionContext,
  snapshot: AccountSnapshot,
  today: string,
): Promise<{ opportunities: Opportunity[]; regionalMinor: number; hasActivity: boolean; communityKnown: boolean; regional: RegionalCreditsView | null; yearEnd: YearEndBase | null }> {
  const year = Number(today.slice(0, 4));
  const [suggestion, situation, entries, movements] = await Promise.all([
    readYearSuggestion(context),
    readTaxSituation(context.supabase, context.user.id).catch(() => null),
    readAnnualEntries(context.supabase, context.user.id, year).catch(() => null),
    readYearMovements(context.supabase, context.user.id, year).catch(() => []),
  ]);
  const input: SavingsInput = {
    today,
    suggestion,
    community: situation?.community ?? null,
    simplifiedModality: situation?.simplifiedModality ?? null,
    household: situation ? householdOfRecords(situation.taxpayer, situation.members, year) : undefined,
    employmentNetMinor: entries?.employmentNetMinor ?? undefined,
    members: situation?.members,
    taxpayerBirthYear: situation?.taxpayer.birthYear ?? null,
    homeRentMinor: movements
      .filter((row) => row.activityScope === "personal" && row.category === "rent" && row.amountMinor < 0 && row.currency === "EUR")
      .reduce((sum, row) => sum - row.amountMinor, 0),
    salaried: Boolean(snapshot.employment?.isCurrent),
    registrationStartDate: snapshot.business?.registrationStartDate ?? null,
    taxRegime: snapshot.business?.taxRegime ?? null,
    vatRegime: snapshot.business?.vatRegime ?? null,
    businessRows: movements.filter((row) => row.activityScope === "business" && row.currency === "EUR"),
  };
  const regional = regionalCreditsView(input);
  const { opportunities, regionalMinor } = savingsWithRegionalList(savingsOpportunities(input), regional);
  return {
    opportunities,
    regionalMinor,
    hasActivity: Boolean(suggestion && suggestion.counts.used > 0),
    communityKnown: Boolean(situation?.community),
    regional,
    yearEnd: yearEndBase(input),
  };
}
