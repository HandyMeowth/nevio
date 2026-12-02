import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { OnboardingWizard } from "@/features/onboarding/components/OnboardingWizard";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { requestLocale } from "@/lib/i18n/request";
import { effectiveLocale } from "@/lib/locale";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Onboarding",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <OnboardingContent />
    </Suspense>
  );
}

async function OnboardingContent() {
  const context = await requireSession("/onboarding");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <OnboardingFrame>
        <StoreNotice message={snapshot.message} />
      </OnboardingFrame>
    );
  }
  if (snapshot?.profile.onboardingCompletedAt) {
    redirect("/overview");
  }

  // No saved language yet for a new account: start from the browser language.
  const locale = effectiveLocale("/onboarding", snapshot?.profile.preferredLanguage ?? (await requestLocale()));
  return (
    <OnboardingFrame locale={locale}>
      <OnboardingWizard
        userId={context.user.id}
        initialDisplayName={snapshot?.profile.displayName || context.user.displayName}
        initialLocale={locale}
      />
    </OnboardingFrame>
  );
}

function OnboardingFrame({ children, locale = "en" }: { children: React.ReactNode; locale?: string }) {
  return (
    <div className="min-h-full bg-paper">
      <DocumentLocale locale={locale} title={locale === "es" ? "Primeros pasos · NEVIO" : undefined} />
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-5 py-6">
        <Wordmark />
        <div className="w-28 rounded-control bg-navy">
          <SignOutButton />
        </div>
      </header>
      <main id="main" lang={locale} className="mx-auto w-full min-w-0 max-w-2xl px-5 pb-16">
        {children}
      </main>
    </div>
  );
}
