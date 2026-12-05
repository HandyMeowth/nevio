import { MultiActivityNote } from "@/features/social-security/components/MultiActivityNote";
import { ReducedContributionNote } from "@/features/social-security/components/ReducedContributionNote";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { RetaOverview } from "@/features/social-security/components/RetaOverview";
import { retaFromMovements, retaScale } from "@/features/social-security/overview";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { readYearSuggestion } from "@/features/taxes/services/year-suggestion";
import { todayIso } from "@/features/taxes/calendar";
import { retaOverviewText } from "@/lib/i18n/reta-overview";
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
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">RETA 2026</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.notAvailable}</p>
        </header>
      </AppShell>
    );
  }

  const o = retaOverviewText[language];
  const reta = retaFromMovements(await readYearSuggestion(context), todayIso(new Date(), snapshot.profile.timezone));

  return (
    <AppShell current="social-security" pathname="/social-security" locale={snapshot.profile.preferredLanguage} banner={banner}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">RETA 2026</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            {t.intro}
          </p>
        </header>
        <RetaOverview locale={language} estimate={reta} scale={reta ? retaScale(reta.steps.totalRateHundredthsOfPercent) : []} />
        <ReducedContributionNote locale={language} onDate="2026-12-31" />
        <MultiActivityNote locale={language} onDate="2026-12-31" />
        <DetailsSection id="detalle-reta" title={o.detailsForm} hint={o.detailsFormHint}>
          <RetaForm locale={language} />
        </DetailsSection>
        <DetailsSection id="antes-reta" title={o.detailsBefore}>
          <ul className="list-disc space-y-2 py-2 pl-8 text-sm leading-6 text-ink">
            {t.before.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </DetailsSection>
      </div>
    </AppShell>
  );
}
