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

export const metadata: Metadata = {
  title: "Import transactions",
};

export default function ImportTransactionsPage() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm text-muted">Loading import…</p>}>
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
          <h1 className="text-2xl font-semibold text-navy">Accounts could not be loaded</h1>
          <p className="mt-3 text-sm leading-6 text-danger" role="alert">
            {failure ?? "The accounts could not be read."}
          </p>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell current="transactions" pathname="/transactions/import" locale={snapshot.profile.preferredLanguage}>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Transactions</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Import a CSV</h1>
        <p className="mt-3 text-lg text-muted">
          Choose or create an account, map the columns from your bank export, and import the rows. Rejected rows stay visible. Nothing is imported silently.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/transactions" className="font-semibold text-navy underline decoration-line underline-offset-4">
            Back to transactions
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
      />
    </AppShell>
  );
}
