import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProfessionalSettingsForm } from "@/features/profile/components/SettingsForms";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { settingsText } from "@/lib/i18n/settings";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Professional details",
};

export default function ProfessionalSettingsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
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

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const text = settingsText[language];

  return (
    <AppShell current="settings" pathname="/settings/professional" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{text.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{text.professional.title}</h1>
        <p className="mt-3 text-lg text-muted">{text.professional.lede}</p>
      </header>
      <div className="mt-8 max-w-xl">
        <ProfessionalSettingsForm snapshot={snapshot} locale={language} />
      </div>
      <p className="mt-8 text-sm">
        <Link href="/settings/profile" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {text.professional.editProfile}
        </Link>
      </p>
    </AppShell>
  );
}
