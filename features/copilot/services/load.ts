import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { summarizeYear } from "@/features/activity/monthly";
import { buildCopilotContext, type CopilotContext } from "@/features/copilot/context";
import { readBusinessInvoiceRows, readYearMovements } from "@/features/finance/services/store";
import type { AccountSnapshot } from "@/features/profile/account";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { filingModelsForRegime, filingModelsForVatRegime } from "@/features/reminders/relevance";
import { coreFilingModels } from "@/features/taxes/rules/es/filing-deadlines";
import { suggestModelo130 } from "@/features/taxes/modelo130-suggestion";
import { estimateModelo303 } from "@/features/taxes/modelo303";
import { estimateSetAside, setAsidePeriods } from "@/features/taxes/set-aside";

/**
 * Reads the user's own rows and reduces them to totals and estimates.
 * Every figure comes from the same functions the pages use. Throws FinanceStoreError when a read fails.
 */
export async function loadCopilotContext(supabase: SupabaseClient, userId: string, snapshot: AccountSnapshot): Promise<CopilotContext> {
  const today = todayIso(new Date(), snapshot.profile.timezone);
  const year = Number(today.slice(0, 4));
  const activity = summarizeYear(await readYearMovements(supabase, userId, year), year);

  const spain = snapshot.profile.taxJurisdiction === "ES";
  const periods = spain ? setAsidePeriods(today) : null;
  let setAside = null;
  let modelo303 = null;
  let modelo130 = null;
  if (periods) {
    const [quarterRows, yearRows] = await Promise.all([
      readBusinessInvoiceRows(supabase, userId, periods.quarterPeriod),
      readBusinessInvoiceRows(supabase, userId, periods.yearPeriod),
    ]);
    if (yearRows.length > 0) {
      setAside = estimateSetAside({ today, quarterRows, yearRows });
      modelo130 = suggestModelo130(yearRows);
    }
    if (quarterRows.length > 0) {
      const result = estimateModelo303({ year: 2026, quarter: periods.quarter, rows: quarterRows, earlierCreditsMinor: 0, calculatedOn: today });
      modelo303 = result.ok ? result.estimate : null;
    }
  }

  return buildCopilotContext({
    today,
    snapshot,
    year,
    activity,
    setAside,
    modelo303,
    modelo130,
    deadlines: spain ? upcomingDeadlines(today, filingModelsForVatRegime(filingModelsForRegime(coreFilingModels, snapshot.business?.taxRegime ?? null), snapshot.business ? [snapshot.business.vatRegime] : [], today)) : [],
  });
}
