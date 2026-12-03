import { MultiActivityNote } from "@/features/social-security/components/MultiActivityNote";
import { ReducedContributionNote } from "@/features/social-security/components/ReducedContributionNote";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { RetaForm } from "@/features/social-security/components/RetaForm";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { socialText } from "@/lib/i18n/social";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Social Security",
};

export default function SocialSecurityPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SocialSecurityContent />
    </Suspense>
  );
}

async function SocialSecurityContent() {
  const context = await requireSession("/social-security");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="social-security" pathname="/social-security">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = socialText[language].reta;
  const banner = t.banner;

  if (snapshot.profile.taxJurisdiction !== "ES") {
    return (
      <AppShell current="social-security" pathname="/social-security" locale={snapshot.profile.preferredLanguage} banner={banner}>
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">RETA 2026</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.notAvailable}</p>
        </header>
      </AppShell>
    );
  }

  return (
    <AppShell current="social-security" pathname="/social-security" locale={snapshot.profile.preferredLanguage} banner={banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">RETA 2026</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            {t.intro}
          </p>
        </header>
        <Card className="p-5">
          <h2 className="text-2xl font-semibold text-navy">{t.beforeTitle}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
            {t.before.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Card>
        <RetaForm locale={language} />
        <ReducedContributionNote locale={language} onDate="2026-12-31" />
      <MultiActivityNote locale={language} onDate="2026-12-31" />
      </div>
    </AppShell>
  );
}
