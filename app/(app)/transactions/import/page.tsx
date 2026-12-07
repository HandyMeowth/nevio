import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { ImportWizard } from "@/features/finance/components/ImportWizard";
import { BankConnect, type BankOutcome } from "@/features/banking/components/BankConnect";
import { BankingError, listSpanishBanks, readBankingConfig } from "@/features/banking/enable-banking";
import { isExpired, readConnections } from "@/features/banking/services/connections";
import { formatDate } from "@/lib/i18n/format";
import { FinanceStoreError, listBankAccounts } from "@/features/finance/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { importerText } from "@/lib/i18n/importer";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { AppLoading } from "@/components/layout/AppLoading";
import { legalOwner } from "@/lib/legal/owner";

const welcomeText = {
  es: {
    title: "Tu cuenta está lista. Último paso: tus movimientos",
    body: "Con los movimientos de tu banco, NEVIO calcula lo que debes apartar, propone cómo clasificar cada uno y prepara tus modelos. Tarda un par de minutos.",
    steps: [
      "En la web o la app de tu banco, descarga los movimientos del año en CSV o Excel guardado como CSV.",
      "Súbelo aquí abajo: NEVIO reconoce las columnas de la mayoría de bancos españoles.",
      "En Movimientos, acepta las sugerencias de NEVIO de un clic.",
    ],
    skip: "Hacerlo más tarde",
    demo: "Ver antes la demo con datos de ejemplo",
  },
  en: {
    title: "Your account is ready. Last step: your movements",
    body: "With your bank movements, NEVIO works out what to set aside, suggests how to sort each one and prepares your returns. It takes a couple of minutes.",
    steps: [
      "On your bank's website or app, download the year's movements as CSV (or Excel saved as CSV).",
      "Upload it below: NEVIO recognises the columns of most Spanish banks.",
      "In Transactions, accept NEVIO's suggestions in one click.",
    ],
    skip: "Do it later",
    demo: "See the demo with sample data first",
  },
} as const;

export const metadata: Metadata = {
  title: "Import transactions",
};

type ImportSearchParams = Promise<{ bank?: string; added?: string; known?: string; bienvenida?: string }>;

export default function ImportTransactionsPage({ searchParams }: { searchParams: ImportSearchParams }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <ImportContent searchParams={searchParams} />
    </Suspense>
  );
}

function bankOutcome(params: Awaited<ImportSearchParams>): BankOutcome | null {
  const kind = params.bank;
  if (kind === "done") {
    return { kind, added: Number(params.added) || 0, known: Number(params.known) || 0 };
  }
  return kind === "off" || kind === "input" || kind === "bank" || kind === "cancelled" || kind === "noaccount" || kind === "expired" || kind === "disconnected" ? { kind } : null;
}

async function ImportContent({ searchParams }: { searchParams: ImportSearchParams }) {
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
  let accounts: Awaited<ReturnType<typeof listBankAccounts>> | undefined;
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

  // The bank connection appears only once Enable Banking is configured, and, while the Enable Banking app is in
  // restricted mode (only the owner's own accounts work), only to the owner. ENABLE_BANKING_PUBLIC=true opens it to all.
  const bankingOpen = process.env.ENABLE_BANKING_PUBLIC === "true" || context.user.email?.trim().toLowerCase() === legalOwner.email;
  const banking = bankingOpen ? readBankingConfig() : null;
  let banks: string[] | null = null;
  let banksError = "";
  if (banking) {
    try {
      banks = await listSpanishBanks(banking);
    } catch (error) {
      if (!(error instanceof BankingError)) {
        throw error;
      }
      banksError = error.code;
    }
  }
  const params = await searchParams;
  const outcome = bankOutcome(params);
  const welcome = params.bienvenida === "1" ? welcomeText[language] : null;
  const now = new Date();
  const connections = banking
    ? ((await readConnections(context.supabase, context.user.id)) ?? []).map((connection) => ({
        id: connection.id,
        bank: connection.bankName,
        account: accounts?.find((account) => account.id === connection.accountId)?.name ?? "",
        until: formatDate(connection.validUntil.slice(0, 10), language),
        last: connection.lastSyncedAt ? formatDate(connection.lastSyncedAt.slice(0, 10), language) : null,
        expired: isExpired(connection, now),
      }))
    : [];

  return (
    <AppShell current="transactions" pathname="/transactions/import" locale={snapshot.profile.preferredLanguage}>
      {welcome ? (
        <section className="mb-8 rounded-card border border-[#16a34a]/40 bg-[#16a34a]/10 p-5" aria-labelledby="welcome-heading">
          <h2 id="welcome-heading" className="text-2xl font-semibold text-navy">{welcome.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">{welcome.body}</p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-6 text-ink">
            {welcome.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            <Link href="/overview" className="text-navy underline decoration-line underline-offset-4">{welcome.skip}</Link>
            <Link href={language === "es" ? "/demo" : "/demo/en"} className="text-sage-ink underline underline-offset-4">{welcome.demo}</Link>
          </p>
        </section>
      ) : null}
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
        <p className="mt-3 text-lg text-muted">
          {t.intro}
        </p>
        <p className="mt-4 text-sm">
          <Link href="/transactions" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.back}
          </Link>
        </p>
      </header>
      {banking ? <BankConnect locale={language} accounts={accounts.map((account) => ({ id: account.id, name: account.name }))} banks={banks} banksError={banksError} outcome={outcome} connections={connections} /> : null}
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
