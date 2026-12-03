import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { AskCard, ConsentCard } from "@/features/copilot/components/CopilotPanel";
import { CopilotStoreError, readAiConsent, readQuestionsToday } from "@/features/copilot/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { copilotText } from "@/lib/i18n/copilot";
import { uiLocale } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "NEVIO AI",
};

export default function CopilotPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CopilotContent />
    </Suspense>
  );
}

async function CopilotContent() {
  const context = await requireSession("/copilot");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="copilot" pathname="/copilot">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const locale = snapshot.profile.preferredLanguage;
  const t = copilotText[uiLocale(locale)];
  const configured = (process.env.OPENAI_API_KEY ?? "").trim() !== "";

  let consent: string | null = null;
  let usedToday = 0;
  let failed = false;
  try {
    [consent, usedToday] = await Promise.all([
      readAiConsent(context.supabase, context.user.id),
      readQuestionsToday(context.supabase, context.user.id),
    ]);
  } catch (error) {
    if (!(error instanceof CopilotStoreError)) {
      throw error;
    }
    failed = true;
  }

  return (
    <AppShell current="copilot" pathname="/copilot" locale={locale}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
        {failed ? (
          <p className="text-sm leading-6 text-danger" role="alert">
            {t.loadFailed}
          </p>
        ) : !configured ? (
          <p className="max-w-2xl text-sm leading-6 text-ink">{t.notConfigured}</p>
        ) : consent ? (
          <AskCard locale={locale} usedToday={usedToday} />
        ) : (
          <ConsentCard locale={locale} />
        )}
      </div>
    </AppShell>
  );
}
