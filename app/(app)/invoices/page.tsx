import { todayIso } from "@/features/taxes/calendar";
import { InvoiceList } from "@/features/invoices/components/InvoiceList";
import { DetailsSection } from "@/features/taxes/components/DetailsSection";
import { invoiceViewText } from "@/lib/i18n/invoice-view";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { RecordsCard } from "@/features/invoices/components/RecordsCard";
import { checkChain } from "@/features/invoices/records";
import { readInvoiceRecords } from "@/features/invoices/services/records-store";
import { AppLoading } from "@/components/layout/AppLoading";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { invoiceNumberLabel } from "@/features/invoices/amounts";
import { ClientForm, DeleteClientButton, IssuerForm } from "@/features/invoices/components/PartyForms";
import { PaymentButton } from "@/features/invoices/components/PaymentForms";
import { InvoiceTotalsCard } from "@/features/invoices/components/InvoiceTotalsCard";
import { proposePayments, type Inflow, type PaymentProposal } from "@/features/invoices/payments";
import { invoiceTotals } from "@/features/invoices/totals";
import { InvoiceStoreError, listClients, listInflowsSince, listInvoices, readInflows, readIssuer, type InvoiceClient, type InvoiceRecord, type Issuer } from "@/features/invoices/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "Invoices",
};

export default function InvoicesPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <InvoicesContent />
    </Suspense>
  );
}

async function InvoicesContent() {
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
  const language = uiLocale(locale);
  const t = invoicesText[language];
  const money = (minor: number) => formatMoney(minor, "EUR", language);

  let issuer: Issuer | null = null;
  let clients: InvoiceClient[] = [];
  let invoices: InvoiceRecord[] = [];
  let proposals: PaymentProposal[] = [];
  let paidWith = new Map<string, Inflow>();
  let failed = false;
  try {
    [issuer, clients, invoices] = await Promise.all([
      readIssuer(context.supabase, context.user.id),
      listClients(context.supabase, context.user.id),
      listInvoices(context.supabase, context.user.id),
    ]);
    const linked = invoices.flatMap((invoice) => (invoice.transactionId ? [invoice.transactionId] : []));
    const pending = invoices.filter((invoice) => invoice.rectifiesInvoiceId === null && invoice.transactionId === null && invoice.payableMinor > 0);
    const earliest = pending.reduce<string | null>((first, invoice) => (first === null || invoice.issueDate < first ? invoice.issueDate : first), null);
    const [inflows, linkedInflows] = await Promise.all([
      earliest ? listInflowsSince(context.supabase, context.user.id, earliest) : Promise.resolve([]),
      readInflows(context.supabase, context.user.id, linked),
    ]);
    paidWith = linkedInflows;
    proposals = proposePayments(pending, inflows, new Set(linked));
  } catch (error) {
    if (!(error instanceof InvoiceStoreError)) {
      throw error;
    }
    failed = true;
  }
  const ready = issuer !== null && clients.length > 0;
  const labelOf = new Map(invoices.map((invoice) => [invoice.id, invoiceNumberLabel(invoice.series, invoice.number)]));
  const sure = proposals.filter((proposal) => proposal.sure);
  const p = t.payments;
  const v = invoiceViewText[language];
  // What is invoiced, collected and still owed this year: a count of the invoices, not a tax figure.
  const year = Number(new Date().toLocaleDateString("en-CA", { timeZone: snapshot.profile.timezone }).slice(0, 4));
  const totals = invoiceTotals(
    invoices.map((invoice) => ({
      issueDate: invoice.issueDate,
      payableMinor: invoice.payableMinor,
      paid: invoice.transactionId !== null,
      rectifying: invoice.rectifiesInvoiceId !== null,
    })),
    year,
  );

  // The chain of invoicing records. Null until its migration is applied: the old note stays.
  const records = await readInvoiceRecords(context.supabase, context.user.id);

  return (
    <AppShell current="invoices" pathname="/invoices" locale={locale}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
          {records === null ? <p className="mt-3 rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink">{t.notVerifactu}</p> : null}
        </header>
        {records !== null ? <RecordsCard check={checkChain(records)} locale={language} /> : null}

        {failed ? (
          <p className="text-sm leading-6 text-danger" role="alert">
            {t.loadFailed}
          </p>
        ) : (
          <>
            {invoices.length > 0 ? <InvoiceTotalsCard totals={totals} locale={language} /> : null}
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-navy">{t.listTitle}</h2>
                {ready ? (
                  <Link href="/invoices/new" className={buttonClassName("primary")}>
                    {t.newInvoice}
                  </Link>
                ) : (
                  <p className="text-sm text-muted">{t.needSetup}</p>
                )}
              </div>
              {invoices.length === 0 ? (
                <p className="text-sm leading-6 text-ink">{t.listEmpty}</p>
              ) : (
                <InvoiceList
                  locale={language}
                  today={todayIso(new Date(), snapshot.profile.timezone)}
                  items={invoices.map((invoice) => ({
                    id: invoice.id,
                    number: invoiceNumberLabel(invoice.series, invoice.number),
                    issueDate: invoice.issueDate,
                    client: invoice.client.legal_name,
                    totalMinor: invoice.totalMinor,
                    payableMinor: invoice.payableMinor,
                    status:
                      invoice.rectifiesInvoiceId !== null
                        ? { kind: "rectifying" as const }
                        : invoice.transactionId
                          ? { kind: "paid" as const, on: paidWith.get(invoice.transactionId)?.bookingDate ?? invoice.issueDate }
                          : { kind: "pending" as const },
                    actions: (
                      <>
                        <Link href={`/invoices/${invoice.id}`} className={buttonClassName("secondary")}>
                          {t.open}
                        </Link>
                        {invoice.rectifiesInvoiceId === null && ready ? (
                          <Link href={`/invoices/new?from=${invoice.id}`} title={t.duplicateHint} className={buttonClassName("secondary")}>
                            {t.duplicate}
                          </Link>
                        ) : null}
                      </>
                    ),
                  }))}
                />
              )}
            </section>

            {proposals.length > 0 ? (
              <Card className="space-y-4 p-5">
                <h2 className="text-xl font-bold tracking-tight text-navy">{p.title}</h2>
                <p className="max-w-2xl text-sm leading-6 text-muted">{p.intro}</p>
                {sure.length > 1 ? (
                  <PaymentButton locale={locale} label={p.confirmAll(sure.length)} pairs={sure.map((proposal) => `${proposal.invoiceId}:${proposal.candidates[0]?.id ?? ""}`)} />
                ) : null}
                <ul className="divide-y divide-line">
                  {proposals.map((proposal) => (
                    <li key={proposal.invoiceId} className="space-y-2 py-4">
                      <p className="text-sm leading-6">
                        <span className="font-semibold text-navy tabular-nums">{labelOf.get(proposal.invoiceId)}</span>
                        <span className="text-muted"> · {money(proposal.candidates[0]?.amountMinor ?? 0)} · </span>
                        <span className="text-muted">{proposal.sure ? p.sure : p.choose}</span>
                      </p>
                      {proposal.candidates.map((candidate) => (
                        <div key={candidate.id} className="flex flex-wrap items-center justify-between gap-3">
                          <span className="min-w-0 break-words text-sm leading-6 text-ink">{p.movement(formatDate(candidate.bookingDate, language), candidate.description)}</span>
                          <PaymentButton locale={locale} label={p.confirm} pairs={[`${proposal.invoiceId}:${candidate.id}`]} />
                        </div>
                      ))}
                    </li>
                  ))}
                </ul>
              </Card>
            ) : null}

            <DetailsSection id="emisor" title={v.issuer} hint={v.issuerHint}>
              <div className="space-y-4 p-2">
                <p className="text-sm leading-6 text-muted">{t.issuerIntro}</p>
                <IssuerForm locale={locale} issuer={issuer} />
              </div>
            </DetailsSection>
            <DetailsSection id="clientes" title={v.clients} hint={v.clientsHint(clients.length)}>
              <div className="space-y-4 p-2">
                {clients.length === 0 ? (
                  <p className="text-sm leading-6 text-ink">{t.clientsEmpty}</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {clients.map((client) => (
                      <li key={client.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <span className="min-w-0 text-sm leading-6">
                          <span className="block break-words font-semibold text-navy">{client.legalName}</span>
                          <span className="text-muted">
                            {client.taxId} · {client.postalCode} {client.city} ({client.country})
                          </span>
                        </span>
                        <DeleteClientButton locale={locale} clientId={client.id} />
                      </li>
                    ))}
                  </ul>
                )}
                <ClientForm key={clients.length} locale={locale} />
              </div>
            </DetailsSection>
          </>
        )}
      </div>
    </AppShell>
  );
}
