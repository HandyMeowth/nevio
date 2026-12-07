import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AppLoading } from "@/components/layout/AppLoading";
import { readYearMovements } from "@/features/finance/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { readAnnualEntries } from "@/features/profile/services/annual-entries-store";
import { householdOfRecords } from "@/features/taxes/household";
import { readTaxSituation } from "@/features/profile/services/tax-situation-store";
import { SavingsScreen } from "@/features/savings/components/SavingsScreen";
import { savingsOpportunities } from "@/features/savings/opportunities";
import { todayIso } from "@/features/taxes/calendar";
import { readYearSuggestion } from "@/features/taxes/services/year-suggestion";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { savingsText } from "@/lib/i18n/savings";

export const metadata: Metadata = {
  title: "Savings",
};

export default function SavingsPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <SavingsContent />
    </Suspense>
  );
}

async function SavingsContent() {
  const context = await requireSession("/savings");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="savings" pathname="/savings">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = savingsText[language];
  const today = todayIso(new Date(), snapshot.profile.timezone);
  const year = Number(today.slice(0, 4));
  const [suggestion, situation, entries, movements] = await Promise.all([
    readYearSuggestion(context),
    readTaxSituation(context.supabase, context.user.id).catch(() => null),
    readAnnualEntries(context.supabase, context.user.id, year).catch(() => null),
    readYearMovements(context.supabase, context.user.id, year).catch(() => []),
  ]);
  const opportunities = savingsOpportunities({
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
    businessRows: movements.filter((row) => row.activityScope === "business" && row.currency === "EUR"),
  });

  return (
    <AppShell current="savings" pathname="/savings" locale={snapshot.profile.preferredLanguage} banner={t.banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
        {snapshot.profile.taxJurisdiction === "ES" ? (
          <SavingsScreen locale={language} opportunities={opportunities} hasActivity={Boolean(suggestion && suggestion.counts.used > 0)} communityKnown={Boolean(situation?.community)} />
        ) : null}
      </div>
    </AppShell>
  );
}
