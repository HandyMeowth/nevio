import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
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
    <Suspense fallback={<PageLoading />}>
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

  return (
    <AppShell current="invoices" pathname="/invoices" locale={locale}>
      <div className="min-w-0 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
          <p className="mt-3 rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink">{t.notVerifactu}</p>
        </header>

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
                <Table>
                  <thead>
                    <tr>
                      <Th>{t.thNumber}</Th>
                      <Th>{t.thDate}</Th>
                      <Th>{t.thClient}</Th>
                      <Th numeric>{t.thTotal}</Th>
                      <Th numeric>{t.thPayable}</Th>
                      <Th>{p.thStatus}</Th>
                      <Th>
                        <span className="sr-only">{t.open}</span>
                      </Th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <Td>
                          <span className="font-semibold text-navy tabular-nums">{invoiceNumberLabel(invoice.series, invoice.number)}</span>
                          {invoice.rectifiesInvoiceId ? <span className="mt-1 block text-xs font-medium text-muted">{t.rectifyingTag}</span> : null}
                        </Td>
                        <Td nowrap>{formatDate(invoice.issueDate, language)}</Td>
                        <Td>
                          <span className="block max-w-xs break-words">{invoice.client.legal_name}</span>
                        </Td>
                        <Td numeric>{money(invoice.totalMinor)}</Td>
                        <Td numeric>{money(invoice.payableMinor)}</Td>
                        <Td>
                          {invoice.rectifiesInvoiceId !== null ? (
                            "—"
                          ) : invoice.transactionId ? (
                            <span className="font-medium text-sage-ink">{p.paid(formatDate(paidWith.get(invoice.transactionId)?.bookingDate ?? invoice.issueDate, language))}</span>
                          ) : (
                            <span className="text-muted">{p.pending}</span>
                          )}
                        </Td>
                        <Td>
                          <div className="flex flex-wrap gap-2">
                            <Link href={`/invoices/${invoice.id}`} className={buttonClassName("secondary")}>
                              {t.open}
                            </Link>
                            {invoice.rectifiesInvoiceId === null && ready ? (
                              <Link href={`/invoices/new?from=${invoice.id}`} title={t.duplicateHint} className={buttonClassName("secondary")}>
                                {t.duplicate}
                              </Link>
                            ) : null}
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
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

            <div className="grid gap-5 xl:grid-cols-2">
              <Card className="space-y-4 p-5">
                <h2 className="text-xl font-bold tracking-tight text-navy">{t.issuerTitle}</h2>
                <p className="text-sm leading-6 text-muted">{t.issuerIntro}</p>
                <IssuerForm locale={locale} issuer={issuer} />
              </Card>
              <Card className="space-y-4 p-5">
                <h2 className="text-xl font-bold tracking-tight text-navy">{t.clientsTitle}</h2>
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
              </Card>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
