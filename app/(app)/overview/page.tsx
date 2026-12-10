import { QuickActions } from "@/features/mobile/components/QuickActions";
import { countPendingMovements } from "@/features/finance/services/suggestions";
import { ReviewAsk } from "@/features/reviews/components/ReviewAsk";
import { reviewAskDue } from "@/features/reviews/review-link";
import { uiLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { summarizeYear, type YearActivity } from "@/features/activity/monthly";
import { PersonalizedOverview } from "@/features/dashboard/components/PersonalizedOverview";
import { YearGlance } from "@/features/dashboard/components/YearGlance";
import { resolvePeriod } from "@/features/finance/periods";
import type { CurrencyTotals } from "@/features/finance/totals";
import { FinanceStoreError, readBusinessInvoiceRows, readTransactionTotals, readYearMovements } from "@/features/finance/services/store";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { modelo303DeadlineNote } from "@/features/reminders/relevance";
import { readFilingModels } from "@/features/reminders/services/relevance";
import { SetAsideCard } from "@/features/taxes/components/SetAsideCard";
import { shownReserve, taxesScreen } from "@/features/taxes/regime-view";
import { MoneyShortcuts } from "@/features/dashboard/components/MoneyShortcuts";
import { SavingsGlance } from "@/features/savings/components/SavingsGlance";
import { loadSavings } from "@/features/savings/services/load";
import { estimateSetAside, setAsidePeriods, type SetAsideEstimate } from "@/features/taxes/set-aside";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { AppLoading } from "@/components/layout/AppLoading";

export const metadata: Metadata = {
  title: "Overview",
};

function one(value: string | string[] | undefined): string {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }
  return "";
}

export default function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string | string[]; from?: string | string[]; to?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<AppLoading />}>
      <OverviewContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OverviewContent({
  searchParams,
}: {
  searchParams: Promise<{ period?: string | string[]; from?: string | string[]; to?: string | string[] }>;
}) {
  const context = await requireSession("/overview");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="overview" pathname="/overview">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const params = await searchParams;
  // No period asked for: the year, not the month. A month that has just started is empty and says nothing.
  const period = resolvePeriod({
    preset: one(params.period) === "" ? "this-year" : one(params.period),
    from: one(params.from),
    to: one(params.to),
    timeZone: snapshot.profile.timezone,
    now: new Date(),
  });
  let totals: CurrencyTotals[] = [];
  let totalsMessage: string | null = null;
  if (period.from && period.to) {
    try {
      totals = await readTransactionTotals(context.supabase, period.from, period.to);
    } catch (error) {
      if (!(error instanceof FinanceStoreError)) {
        throw error;
      }
      totalsMessage = error.message;
    }
  }

  // Spain only: a rough amount to keep aside, from the business movements with VAT details.
  let setAside: SetAsideEstimate | null = null;
  let setAsideMessage: string | null = null;
  if (snapshot.profile.taxJurisdiction === "ES") {
    const today = todayIso(new Date(), snapshot.profile.timezone);
    const periods = setAsidePeriods(today);
    if (periods) {
      try {
        const [quarterRows, yearRows] = await Promise.all([
          readBusinessInvoiceRows(context.supabase, context.user.id, periods.quarterPeriod),
          readBusinessInvoiceRows(context.supabase, context.user.id, periods.yearPeriod),
        ]);
        // Shown only once at least one business movement exists, so an empty account sees no zero.
        if (yearRows.length > 0) {
          setAside = estimateSetAside({ today, quarterRows, yearRows });
        }
      } catch (error) {
        if (!(error instanceof FinanceStoreError)) {
          throw error;
        }
        setAsideMessage = error.message;
      }
    }
  }

  // The year at a glance. A failed read hides the block: the totals below still say what went wrong.
  const todayDate = todayIso(new Date(), snapshot.profile.timezone);
  const glanceYear = Number(todayDate.slice(0, 4));
  let yearActivity: YearActivity | null = null;
  let glanceReady = true;
  try {
    const summary = summarizeYear(await readYearMovements(context.supabase, context.user.id, glanceYear), glanceYear);
    yearActivity = summary?.find((item) => item.currency === "EUR") ?? null;
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    glanceReady = false;
  }
  const deadlines =
    snapshot.profile.taxJurisdiction === "ES" ? upcomingDeadlines(todayDate, await readFilingModels(context.supabase, context.user.id, Number(todayDate.slice(0, 4)))) : [];

  // The "pay less" card: Spain only, and a failed read hides it.
  const savings = snapshot.profile.taxJurisdiction === "ES" ? await loadSavings(context, snapshot, todayDate).catch(() => null) : null;

  // The phone card: a failed count hides the line, the rest still shows.
  const pending = await countPendingMovements(context.supabase, context.user.id).catch(() => null);
  const screen = taxesScreen(snapshot.business?.taxRegime, snapshot.business?.vatRegime);
  const reserveApplies = setAside !== null && shownReserve(setAside, snapshot.business?.taxRegime ?? null, snapshot.business?.vatRegime ?? null) !== null;

  return (
    <AppShell current="overview" pathname="/overview" locale={snapshot.profile.preferredLanguage}>
      <PersonalizedOverview
        snapshot={snapshot}
        newsEmail={context.user.email ?? undefined}
        totals={totals}
        totalsMessage={totalsMessage}
        done={yearActivity && yearActivity.total.movements > 0 ? ["transactions", "taxes"] : []}
        highlight={
          <>
            <QuickActions locale={uiLocale(snapshot.profile.preferredLanguage)} today={todayDate} deadline={deadlines[0] ?? null} pending={pending} sortHref="/transactions" />
            <SetAsideCard
              estimate={reserveApplies ? setAside : null}
              message={setAsideMessage}
              locale={snapshot.profile.preferredLanguage}
              incomeTax={screen.incomeTaxReserve}
              vat={screen.vatReserve}
              vatCaution={screen.vatCaution}
            />
            {savings ? <SavingsGlance locale={uiLocale(snapshot.profile.preferredLanguage)} opportunities={savings.opportunities} regionalMinor={savings.regionalMinor} href="/savings" /> : null}
            {savings ? <MoneyShortcuts locale={uiLocale(snapshot.profile.preferredLanguage)} today={todayDate} hrefs={{ savings: "/savings", documents: "/documents", taxes: "/taxes" }} /> : null}
            {glanceReady ? (
              <YearGlance
                locale={snapshot.profile.preferredLanguage}
                year={glanceYear}
                today={todayDate}
                activity={yearActivity}
                deadlines={deadlines}
                modelo303Note={modelo303DeadlineNote(snapshot.business?.vatRegime, uiLocale(snapshot.profile.preferredLanguage))}
              />
            ) : null}
            {reviewAskDue(snapshot.profile.onboardingCompletedAt, new Date()) ? <ReviewAsk locale={uiLocale(snapshot.profile.preferredLanguage)} /> : null}
          </>
        }
      />
    </AppShell>
  );
}
