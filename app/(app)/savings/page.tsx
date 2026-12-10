import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AppLoading } from "@/components/layout/AppLoading";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { SavingsScreen } from "@/features/savings/components/SavingsScreen";
import { loadSavings } from "@/features/savings/services/load";
import { todayIso } from "@/features/taxes/calendar";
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
  const { opportunities, hasActivity, communityKnown, regional, yearEnd } = await loadSavings(context, snapshot, today);

  return (
    <AppShell current="savings" pathname="/savings" locale={snapshot.profile.preferredLanguage} banner={t.banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
        {snapshot.profile.taxJurisdiction === "ES" ? (
          <SavingsScreen locale={language} opportunities={opportunities} hasActivity={hasActivity} communityKnown={communityKnown} regional={regional} yearEnd={yearEnd ? { today, base: yearEnd } : null} />
        ) : null}
      </div>
    </AppShell>
  );
}
