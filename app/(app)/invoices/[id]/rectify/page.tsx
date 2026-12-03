import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { isUuid } from "@/features/documents/files";
import { invoiceNumberLabel, reversedLines } from "@/features/invoices/amounts";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";
import { InvoiceStoreError, readInvoice, readIssuer } from "@/features/invoices/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { todayIso } from "@/features/taxes/calendar";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "Rectify invoice",
};

type Params = Promise<{ id: string }>;

export default function RectifyInvoicePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <RectifyContent params={params} />
    </Suspense>
  );
}

async function RectifyContent({ params }: { params: Params }) {
  const { id } = await params;
  const context = await requireSession("/invoices");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="invoices" pathname="/invoices">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  const locale = snapshot.profile.preferredLanguage;
  const t = invoicesText[uiLocale(locale)];

  let original;
  try {
    const [issuer, invoice] = await Promise.all([
      readIssuer(context.supabase, context.user.id),
      isUuid(id) ? readInvoice(context.supabase, context.user.id, id) : Promise.resolve(null),
    ]);
    // Only an ordinary invoice is rectified, and the issuer's details are printed on the new one.
    if (!issuer || !invoice || invoice.rectifiesInvoiceId !== null) {
      redirect("/invoices");
    }
    original = invoice;
  } catch (error) {
    if (!(error instanceof InvoiceStoreError)) {
      throw error;
    }
    redirect("/invoices");
  }

  const today = todayIso(new Date(), snapshot.profile.timezone);
  return (
    <AppShell current="invoices" pathname="/invoices" locale={locale}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.form.rectifyTitle(invoiceNumberLabel(original.series, original.number))}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.form.rectifyIntro}</p>
        </header>
        <InvoiceForm
          locale={locale}
          today={today < original.issueDate ? original.issueDate : today}
          clients={[]}
          rectify={{ originalId: original.id, minDate: original.issueDate, withholdingPercent: original.withholdingPercent, lines: reversedLines(original.lines) }}
        />
      </div>
    </AppShell>
  );
}
