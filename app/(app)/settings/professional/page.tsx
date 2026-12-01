import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProfessionalSettingsForm } from "@/features/profile/components/SettingsForms";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Professional details",
};

export default function ProfessionalSettingsPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading professional details…</p>}>
      <ProfessionalSettingsContent />
    </Suspense>
  );
}

async function ProfessionalSettingsContent() {
  const context = await requireSession("/settings/professional");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="settings" pathname="/settings/professional">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  return (
    <AppShell current="settings" pathname="/settings/professional" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Settings</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Professional details</h1>
        <p className="mt-3 text-lg text-muted">Salaried work and self-employment can be saved together. Employer and income stay optional.</p>
      </header>
      <div className="mt-8 max-w-xl">
        <ProfessionalSettingsForm snapshot={snapshot} />
      </div>
      <p className="mt-8 text-sm">
        <Link href="/settings/profile" className="font-semibold text-navy underline decoration-line underline-offset-4">
          Edit profile
        </Link>
      </p>
    </AppShell>
  );
}
