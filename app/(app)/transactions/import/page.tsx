import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { ImportWizard } from "@/features/finance/components/ImportWizard";
import { FinanceStoreError, listBankAccounts } from "@/features/finance/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { importerText } from "@/lib/i18n/importer";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { PageLoading } from "@/components/layout/PageLoading";

export const metadata: Metadata = {
  title: "Import transactions",
};

export default function ImportTransactionsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ImportContent />
    </Suspense>
  );
}

async function ImportContent() {
  const context = await requireSession("/transactions/import");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="transactions" pathname="/transactions/import">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const language = uiLocale(snapshot.profile.preferredLanguage);
  const t = importerText[language];
  let accounts;
  let failure: string | null = null;
  try {
    accounts = await listBankAccounts(context.supabase, context.user.id);
  } catch (error) {
    if (!(error instanceof FinanceStoreError)) {
      throw error;
    }
    failure = error.message;
  }
  if (failure || !accounts) {
    return (
      <AppShell current="transactions" pathname="/transactions/import" locale={snapshot.profile.preferredLanguage}>
        <Card className="p-5">
          <h1 className="text-2xl font-semibold text-navy">{t.loadFailedTitle}</h1>
          <p className="mt-3 text-sm leading-6 text-danger" role="alert">
            {failure ? translateMessage(failure, language) : t.loadFailed}
          </p>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell current="transactions" pathname="/transactions/import" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
        <p className="mt-3 text-lg text-muted">
          {t.intro}
        </p>
        <p className="mt-4 text-sm">
          <Link href="/transactions" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.back}
          </Link>
        </p>
      </header>
      <ImportWizard
        accounts={accounts.map((account) => ({
          id: account.id,
          name: account.name,
          currency: account.currency,
          ibanLast4: account.ibanLast4,
          mapping: account.mapping,
        }))}
        defaultCurrency={snapshot.profile.currency}
        locale={language}
      />
    </AppShell>
  );
}
