import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";
import { sameLines } from "@/features/invoices/amounts";
import type { InvoiceTemplate } from "@/features/invoices/components/InvoiceForm";
import { InvoiceStoreError, listClients, readInvoice, readIssuer } from "@/features/invoices/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { todayIso } from "@/features/taxes/calendar";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "New invoice",
};

type NewInvoiceSearchParams = Promise<{ from?: string | string[] }>;

export default function NewInvoicePage({ searchParams }: { searchParams: NewInvoiceSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewInvoiceContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewInvoiceContent({ searchParams }: { searchParams: NewInvoiceSearchParams }) {
  const context = await requireSession("/invoices/new");
  const snapshot = await loadSnapshot(context);
  if (isStoreError(snapshot)) {
    return (
      <AppShell current="invoices" pathname="/invoices/new">
        <StoreNotice message={snapshot.message} />
      </AppShell>
    );
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  const locale = snapshot.profile.preferredLanguage;
  const t = invoicesText[uiLocale(locale)];

  let clients;
  try {
    const [issuer, list] = await Promise.all([readIssuer(context.supabase, context.user.id), listClients(context.supabase, context.user.id)]);
    if (!issuer || list.length === 0) {
      redirect("/invoices");
    }
    clients = list;
  } catch (error) {
    if (!(error instanceof InvoiceStoreError)) {
      throw error;
    }
    redirect("/invoices");
  }

  // ?from=<invoice>: the next invoice starts from an earlier one, with today's date and its own number.
  const params = await searchParams;
  const fromId = (Array.isArray(params.from) ? params.from[0] : params.from) ?? "";
  let template: InvoiceTemplate | undefined;
  if (/^[0-9a-f-]{36}$/i.test(fromId)) {
    try {
      const earlier = await readInvoice(context.supabase, context.user.id, fromId);
      if (earlier && earlier.rectifiesInvoiceId === null) {
        const client = clients.find((item) => item.legalName === earlier.client.legal_name && item.taxId === earlier.client.tax_id);
        template = {
          clientId: client?.id ?? "",
          withholdingPercent: earlier.withholdingPercent,
          legalNote: earlier.legalNote,
          lines: sameLines(earlier.lines),
        };
      }
    } catch (error) {
      if (!(error instanceof InvoiceStoreError)) {
        throw error;
      }
    }
  }

  return (
    <AppShell current="invoices" pathname="/invoices/new" locale={locale}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.form.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.form.intro}</p>
        </header>
        <InvoiceForm
          locale={locale}
          today={todayIso(new Date(), snapshot.profile.timezone)}
          clients={clients.map((client) => ({ id: client.id, label: `${client.legalName} · ${client.taxId}` }))}
          template={template}
        />
      </div>
    </AppShell>
  );
}
