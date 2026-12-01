import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileSettingsForm } from "@/features/profile/components/SettingsForms";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfileSettingsPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading profile…</p>}>
      <ProfileSettingsContent />
    </Suspense>
  );
}

async function ProfileSettingsContent() {
  const context = await requireSession("/settings/profile");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="settings" pathname="/settings/profile">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  return (
    <AppShell current="settings" pathname="/settings/profile" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Settings</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Profile</h1>
        <p className="mt-3 text-lg text-muted">Name, language, country, and tax jurisdiction. Country and jurisdiction stay explicit choices.</p>
      </header>
      <div className="mt-8 max-w-xl">
        <ProfileSettingsForm snapshot={snapshot} email={context.user.email} />
      </div>
      <p className="mt-8 text-sm">
        <Link href="/settings/professional" className="font-semibold text-navy underline decoration-line underline-offset-4">
          Edit professional details
        </Link>
      </p>
    </AppShell>
  );
}
