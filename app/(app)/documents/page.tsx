import { hasPlanAccess } from "@/features/billing/services/access";
import { PhotoCapture } from "@/features/mobile/components/PhotoCapture";
import { isShareError } from "@/features/mobile/photo";
import { mobileText } from "@/lib/i18n/mobile";
import { DocumentCards } from "@/features/documents/components/DocumentCards";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AppLoading } from "@/components/layout/AppLoading";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AttachForm, DocumentActions, UploadForm } from "@/features/documents/components/DocumentForms";
import { ReadingConsentForm, ReadingPanel } from "@/features/documents/components/ReadingPanel";
import { isUuid } from "@/features/documents/files";
import {
  DocumentStoreError,
  listDocuments,
  listRecentTransactionLabels,
  readDocumentCoverage,
  listUndocumentedExpenses,
  readReadingConsent,
  readTransactionLabel,
  type DocumentCoverage,
  type DocumentRecord,
  type TransactionLabel,
} from "@/features/documents/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { todayIso } from "@/features/taxes/calendar";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { isGmailNotice } from "@/features/mail/match";
import { readMailbox, readMailConfig } from "@/features/mail/services/google";
import { MissingInvoicesCard } from "@/features/documents/components/MissingInvoicesCard";
import { missingInvoices, type UndocumentedExpense } from "@/features/documents/missing-invoices";
import { documentsText } from "@/lib/i18n/documents";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale, type UiLocale } from "@/lib/i18n/locale";
import { readingText } from "@/lib/i18n/reading";

// Reading a document waits for the model, which can take longer than the default limit.
export const maxDuration = 60;

export const metadata: Metadata = {
  title: "Documents",
};

type DocumentsSearchParams = Promise<{ transaction?: string | string[]; compartido?: string | string[]; gmail?: string | string[] }>;

export default function DocumentsPage({ searchParams }: { searchParams: DocumentsSearchParams }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <DocumentsContent searchParams={searchParams} />
    </Suspense>
  );
}

function transactionText(label: TransactionLabel, locale: UiLocale): string {
  const description = label.description.length > 60 ? `${label.description.slice(0, 57)}…` : label.description;
  return `${formatDate(label.bookingDate, locale)} · ${description} · ${formatMoney(label.amountMinor, label.currency, locale)}`;
}

function sizeText(bytes: number, locale: UiLocale): string {
  const format = new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-GB", { maximumFractionDigits: 1 });
  return bytes >= 1024 * 1024 ? `${format.format(bytes / (1024 * 1024))} MB` : `${format.format(Math.max(bytes / 1024, 0.1))} KB`;
}

async function DocumentsContent({ searchParams }: { searchParams: DocumentsSearchParams }) {
  const context = await requireSession("/documents");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="documents" pathname="/documents">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  const locale = snapshot.profile.preferredLanguage;
  const language = uiLocale(locale);
  const t = documentsText[language];

  const params = await searchParams;
  const shared = Array.isArray(params.compartido) ? (params.compartido[0] ?? "") : (params.compartido ?? "");
  const shareError = isShareError(shared) ? mobileText[language].shareErrors[shared] : null;
  const requested = Array.isArray(params.transaction) ? (params.transaction[0] ?? "") : (params.transaction ?? "");

  let documents: DocumentRecord[] | null = null;
  let recent: TransactionLabel[] = [];
  let target: TransactionLabel | null = null;
  let coverage: DocumentCoverage | null = null;
  let undocumented: UndocumentedExpense[] = [];
  const gmailParam = Array.isArray(params.gmail) ? (params.gmail[0] ?? "") : (params.gmail ?? "");
  const mailbox = readMailConfig() ? { email: (await readMailbox(context.supabase, context.user.id))?.email ?? null, notice: isGmailNotice(gmailParam) ? gmailParam : null, paid: await hasPlanAccess(context.supabase, context.user) } : null;
  let readingConsent = false;
  const readingConfigured = (process.env.OPENAI_API_KEY ?? "").trim() !== "";
  const r = readingText[language];
  const year = Number(todayIso(new Date(), snapshot.profile.timezone).slice(0, 4));
  try {
    let consentAt: string | null;
    [documents, recent, target, coverage, consentAt, undocumented] = await Promise.all([
      listDocuments(context.supabase, context.user.id),
      listRecentTransactionLabels(context.supabase, context.user.id),
      isUuid(requested) ? readTransactionLabel(context.supabase, context.user.id, requested) : Promise.resolve(null),
      readDocumentCoverage(context.supabase, context.user.id, year),
      readReadingConsent(context.supabase, context.user.id),
      listUndocumentedExpenses(context.supabase, context.user.id, year),
    ]);
    readingConsent = consentAt !== null;
  } catch (error) {
    if (!(error instanceof DocumentStoreError)) {
      throw error;
    }
  }
  const options = recent.map((label) => ({ id: label.id, label: transactionText(label, language) }));

  return (
    <AppShell current="documents" pathname="/documents" locale={locale}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>

        {documents === null ? (
          <p className="text-sm leading-6 text-danger" role="alert">
            {t.loadFailed}
          </p>
        ) : (
          <>
            {shareError ? (
              <p className="max-w-2xl text-sm leading-6 text-danger" role="alert">
                {shareError}
              </p>
            ) : null}
            <div className="max-w-2xl md:hidden">
              <PhotoCapture locale={language} today={todayIso(new Date(), snapshot.profile.timezone)} />
            </div>
            <Card className="max-w-2xl space-y-4 p-5">
              <h2 className="text-xl font-semibold text-navy">{t.uploadTitle}</h2>
              <UploadForm
                key={target?.id ?? "none"}
                locale={locale}
                transactionId={target?.id ?? null}
                transactionLabel={target ? transactionText(target, language) : null}
              />
            </Card>

            {coverage && coverage.business > 0 ? (
              <div className="max-w-2xl">
                <MissingInvoicesCard locale={language} missing={missingInvoices(undocumented)} gmail={mailbox} />
              </div>
            ) : null}
            {coverage && coverage.business > 0 ? (
              <Card className="max-w-2xl space-y-3 p-5">
                <h2 className="text-xl font-semibold text-navy">{t.coverageTitle(coverage.year)}</h2>
                <p className="text-base leading-7 text-ink">
                  {coverage.withDocument >= coverage.business ? t.coverageComplete : t.coverage(coverage.withDocument, coverage.business)}
                </p>
                <p className="text-sm leading-6 text-muted">{t.coverageNote}</p>
                {coverage.withDocument < coverage.business ? (
                  <Link
                    href={`/transactions?scope=business&from=${coverage.year}-01-01&to=${coverage.year}-12-31`}
                    className={buttonClassName("primary")}
                  >
                    {t.coverageLink}
                  </Link>
                ) : null}
              </Card>
            ) : null}

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-navy">{t.listTitle}</h2>
              {documents.length === 0 ? (
                <p className="text-sm leading-6 text-ink">{t.empty}</p>
              ) : (
                <DocumentCards
                  locale={language}
                  items={documents.map((item) => ({
                    id: item.id,
                    fileName: item.fileName,
                    mimeType: item.mimeType,
                    addedOn: item.createdAt.slice(0, 10),
                    detail: `${t.types[item.mimeType]} · ${sizeText(item.sizeBytes, language)}`,
                    attached: item.transaction ? transactionText(item.transaction, language) : null,
                    footer: (
                      <>
                        <AttachForm key={`${item.id}:${item.transaction?.id ?? "none"}`} locale={locale} documentId={item.id} attached={item.transaction !== null} options={options} />
                        {readingConfigured && item.transaction ? (
                          <ReadingPanel key={`${item.id}:${item.transaction.id}:${readingConsent}`} locale={locale} documentId={item.id} consent={readingConsent} />
                        ) : null}
                        <DocumentActions locale={locale} documentId={item.id} />
                      </>
                    ),
                  }))}
                />
              )}
            </section>

            {readingConfigured && readingConsent ? (
              <section className="max-w-2xl space-y-2">
                <h2 className="text-sm font-semibold text-navy">{r.withdrawTitle}</h2>
                <p className="text-sm leading-6 text-muted">{r.withdrawNote}</p>
                <ReadingConsentForm locale={locale} consent={false} label={r.withdraw} variant="secondary" />
              </section>
            ) : null}
          </>
        )}
      </div>
    </AppShell>
  );
}
