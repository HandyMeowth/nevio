import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileSettingsForm } from "@/features/profile/components/SettingsForms";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { settingsText } from "@/lib/i18n/settings";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfileSettingsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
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

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const text = settingsText[language];

  return (
    <AppShell current="settings" pathname="/settings/profile" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{text.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{text.profile.title}</h1>
        <p className="mt-3 text-lg text-muted">{text.profile.lede}</p>
      </header>
      <div className="mt-8 max-w-xl">
        <ProfileSettingsForm snapshot={snapshot} email={context.user.email} locale={language} />
      </div>
      <p className="mt-8 text-sm">
        <Link href="/settings/professional" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {text.profile.editProfessional}
        </Link>
      </p>
    </AppShell>
  );
}
