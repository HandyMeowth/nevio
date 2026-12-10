import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AppLoading } from "@/components/layout/AppLoading";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { TaxSituationForm, type TaxSituationInitial } from "@/features/profile/components/TaxSituationForm";
import { ProfileStoreError } from "@/features/profile/services/store";
import { readTaxSituation, type StoredTaxSituation } from "@/features/profile/services/tax-situation-store";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { settingsText } from "@/lib/i18n/settings";

export const metadata: Metadata = {
  title: "Tax situation",
};

export default function TaxSituationPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <TaxSituationContent />
    </Suspense>
  );
}

function yearValue(year: number | null | undefined): string {
  return typeof year === "number" ? String(year) : "";
}

function initialValues(situation: StoredTaxSituation | null): TaxSituationInitial {
  return {
    autonomousCommunity: situation?.community ?? "",
    birthYear: yearValue(situation?.taxpayer.birthYear),
    disability: situation?.taxpayer.disability ?? "none",
    needsAssistance: situation?.taxpayer.needsAssistance ?? false,
    simplifiedModality: situation?.simplifiedModality ?? null,
    members: (situation?.members ?? []).map((member) => ({
      relation: member.relation,
      birthYear: yearValue(member.birthYear),
      shared: member.shared,
      disability: member.disability,
      needsAssistance: member.needsAssistance,
    })),
  };
}

async function TaxSituationContent() {
  const context = await requireSession("/settings/tax-situation");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="settings" pathname="/settings/tax-situation">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const text = settingsText[language];
  let situation: StoredTaxSituation | null = null;
  let loadFailed: string | null = null;
  try {
    situation = await readTaxSituation(context.supabase, context.user.id);
  } catch (error) {
    if (!(error instanceof ProfileStoreError)) {
      throw error;
    }
    loadFailed = error.message;
  }

  return (
    <AppShell current="settings" pathname="/settings/tax-situation" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{text.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{text.taxSituation.title}</h1>
        <p className="mt-3 text-lg text-muted">{text.taxSituation.lede}</p>
      </header>
      <div className="mt-8 max-w-xl">
        {loadFailed ? (
          <p className="text-sm leading-6 text-danger" role="alert">
            {translateMessage(loadFailed, language)}
          </p>
        ) : (
          <TaxSituationForm
            initial={initialValues(situation)}
            locale={language}
            showSimplifiedModality={snapshot.business?.taxRegime !== "modules"}
          />
        )}
      </div>
      <p className="mt-8 text-sm">
        <Link href="/settings" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {text.taxSituation.back}
        </Link>
      </p>
    </AppShell>
  );
}
