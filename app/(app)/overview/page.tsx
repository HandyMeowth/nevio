import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PersonalizedOverview } from "@/features/dashboard/components/PersonalizedOverview";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Overview",
};

export default function OverviewPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading your overview…</p>}>
      <OverviewContent />
    </Suspense>
  );
}

async function OverviewContent() {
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

  return (
    <AppShell current="overview" pathname="/overview" locale={snapshot.profile.preferredLanguage}>
      <PersonalizedOverview snapshot={snapshot} />
    </AppShell>
  );
}
