import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AppLoading } from "@/components/layout/AppLoading";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { PpesPlans } from "@/features/retirement/components/PpesPlans";
import { RetirementNotes } from "@/features/retirement/components/RetirementNotes";
import { RetirementPlanner } from "@/features/retirement/components/RetirementPlanner";
import { retirementProps } from "@/features/retirement/props";
import { todayIso } from "@/features/taxes/calendar";
import { readYearSuggestion } from "@/features/taxes/services/year-suggestion";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { retirementText } from "@/lib/i18n/retirement";

export const metadata: Metadata = {
  title: "Retirement",
};

export default function RetirementPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <RetirementContent />
    </Suspense>
  );
}

async function RetirementContent() {
  const context = await requireSession("/retirement");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="retirement" pathname="/retirement">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = retirementText[language];
  const today = todayIso(new Date(), snapshot.profile.timezone);
  const props = retirementProps(language, await readYearSuggestion(context), today);

  return (
    <AppShell current="retirement" pathname="/retirement" locale={snapshot.profile.preferredLanguage} banner={t.banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
        {snapshot.profile.taxJurisdiction === "ES" ? (
          <>
            {props ? <RetirementPlanner {...props} /> : <p className="text-sm leading-6 text-muted">{t.noBrackets}</p>}
            <PpesPlans locale={language} />
            <RetirementNotes locale={language} />
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
