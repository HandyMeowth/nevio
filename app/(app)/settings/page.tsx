import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { FoundationSettings } from "@/features/profile/components/FoundationSettings";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading settings…</p>}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const context = await requireSession("/settings");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="settings" pathname="/settings">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  return (
    <AppShell current="settings" pathname="/settings" locale={snapshot.profile.preferredLanguage}>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/settings/profile" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          Profile
        </Link>
        <Link href="/settings/professional" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          Professional details
        </Link>
      </div>
      <FoundationSettings env={process.env} />
    </AppShell>
  );
}
