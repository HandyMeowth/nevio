import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { isUuid } from "@/features/documents/files";
import {
  formatQuantity,
  groupVat,
  invoiceNumberLabel,
} from "@/features/invoices/amounts";
import {
  DeleteInvoiceForm,
  PrintButton,
} from "@/features/invoices/components/InvoiceActions";
import { PaymentButton } from "@/features/invoices/components/PaymentForms";
import { SendInvoiceForm } from "@/features/invoices/components/SendInvoiceForm";
import type { Inflow } from "@/features/invoices/payments";
import {
  InvoiceStoreError,
  listInvoiceEmails,
  listRectifications,
  readInflows,
  readInvoice,
  type InvoiceEmailRecord,
  type InvoiceRecord,
} from "@/features/invoices/services/store";
import { StoreNotice } from "@/features/profile/components/StoreNotice";
import { isStoreError, loadSnapshot, requireSession } from "@/lib/auth/guard";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import { uiLocale } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "Invoice",
};

type Params = Promise<{ id: string }>;

export default function InvoicePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <InvoiceContent params={params} />
    </Suspense>
  );
}

function Party({
  title,
  taxLabel,
  party,
}: {
  title: string;
  taxLabel: string;
  party: InvoiceRecord["issuer"];
}) {
  return (
    <div className="min-w-0 text-sm leading-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {title}
      </p>
      <p className="mt-1 break-words text-base font-bold text-navy">
        {party.legal_name}
      </p>
      <p className="text-ink">
        {taxLabel}: {party.tax_id}
      </p>
      <p className="break-words text-ink">{party.address}</p>
      <p className="text-ink">
        {party.postal_code} {party.city}
        {party.country && party.country !== "ES" ? ` (${party.country})` : ""}
      </p>
    </div>
  );
}

async function InvoiceContent({ params }: { params: Params }) {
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
  const language = uiLocale(locale);
  const t = invoicesText[language].doc;
  const money = (minor: number) => formatMoney(minor, "EUR", language);

  let invoice: InvoiceRecord | null = null;
  let original: InvoiceRecord | null = null;
  let rectifications: InvoiceRecord[] = [];
  let payment: Inflow | null = null;
  let emails: InvoiceEmailRecord[] = [];
  try {
    invoice = isUuid(id)
      ? await readInvoice(context.supabase, context.user.id, id)
      : null;
    if (invoice?.rectifiesInvoiceId) {
      original = await readInvoice(
        context.supabase,
        context.user.id,
        invoice.rectifiesInvoiceId,
      );
    } else if (invoice) {
      rectifications = await listRectifications(
        context.supabase,
        context.user.id,
        invoice.id,
      );
    }
    if (invoice) {
      emails = await listInvoiceEmails(
        context.supabase,
        context.user.id,
        invoice.id,
      );
    }
    if (invoice?.transactionId) {
      payment =
        (
          await readInflows(context.supabase, context.user.id, [
            invoice.transactionId,
          ])
        ).get(invoice.transactionId) ?? null;
    }
  } catch (error) {
    if (!(error instanceof InvoiceStoreError)) {
      throw error;
    }
  }

  if (!invoice) {
    return (
      <AppShell current="invoices" pathname="/invoices" locale={locale}>
        <p className="text-sm leading-6 text-ink">{t.notFound}</p>
        <Link href="/invoices" className={buttonClassName("secondary", "mt-4")}>
          {t.back}
        </Link>
      </AppShell>
    );
  }

  const label = invoiceNumberLabel(invoice.series, invoice.number);
  const vatGroups = groupVat(invoice.lines);
  const percentOf = new Map(
    vatGroups.map((group) => [group.treatment, group.percent]),
  );

  return (
    <AppShell current="invoices" pathname="/invoices" locale={locale}>
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap gap-3 print:hidden">
          <PrintButton label={t.print} />
          <a
            href={`/invoices/${invoice.id}/pdf`}
            className={buttonClassName("secondary")}
          >
            {invoicesText[language].email.downloadPdf}
          </a>
          {invoice.rectifiesInvoiceId === null ? (
            <Link
              href={`/invoices/${invoice.id}/rectify`}
              className={buttonClassName("secondary")}
            >
              {t.rectify}
            </Link>
          ) : null}
          <Link href="/invoices" className={buttonClassName("secondary")}>
            {t.back}
          </Link>
        </div>

        {rectifications.length > 0 ? (
          <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink print:hidden">
            {t.rectifiedBy}{" "}
            {rectifications.map((item, index) => (
              <span key={item.id}>
                {index > 0 ? ", " : ""}
                <Link
                  href={`/invoices/${item.id}`}
                  className="font-semibold underline"
                >
                  {invoiceNumberLabel(item.series, item.number)}
                </Link>
              </span>
            ))}
          </p>
        ) : null}

        {payment ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-brand-soft px-3 py-3 print:hidden">
            <p className="min-w-0 break-words text-sm leading-6 text-navy">
              {invoicesText[language].payments.paidBy(
                formatDate(payment.bookingDate, language),
                payment.description,
              )}
            </p>
            <PaymentButton
              locale={locale}
              variant="secondary"
              label={invoicesText[language].payments.unlink}
              pairs={[`${invoice.id}:`]}
            />
          </div>
        ) : null}

        <article className="mx-auto max-w-3xl rounded-card border border-line bg-surface p-8 shadow-card print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy">
              {invoice.rectifiesInvoiceId ? t.rectifying : t.invoice}
            </h1>
            <dl className="text-right text-sm leading-6">
              <div>
                <dt className="inline text-muted">{t.number}: </dt>
                <dd className="inline font-bold text-navy tabular-nums">
                  {label}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted">{t.date}: </dt>
                <dd className="inline font-semibold text-navy">
                  {formatDate(invoice.issueDate, language)}
                </dd>
              </div>
            </dl>
          </header>

          {invoice.rectifiesInvoiceId ? (
            <div className="border-b border-line py-4 text-sm leading-6 text-ink">
              {original ? (
                <p className="font-semibold text-navy">
                  {t.rectifies(
                    invoiceNumberLabel(original.series, original.number),
                    formatDate(original.issueDate, language),
                  )}
                </p>
              ) : null}
              <p className="break-words">
                {t.reason}: {invoice.rectificationReason}
              </p>
            </div>
          ) : null}

          <section className="grid gap-6 py-6 sm:grid-cols-2">
            <Party title={t.issuer} taxLabel={t.taxId} party={invoice.issuer} />
            <Party title={t.client} taxLabel={t.taxId} party={invoice.client} />
          </section>

          {/* On a phone the lines scroll sideways rather than being squeezed; print keeps the full width. */}
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full min-w-[30rem] border-collapse text-sm leading-6 print:min-w-0">
              <thead>
                <tr className="border-b-2 border-navy text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  <th scope="col" className="py-2 pr-3">
                    {t.description}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right">
                    {t.quantity}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right">
                    {t.unitPrice}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right">
                    {t.vatColumn}
                  </th>
                  <th scope="col" className="py-2 text-right">
                    {t.amount}
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.lines.map((line, index) => (
                  <tr key={index} className="border-b border-line align-top">
                    <td className="break-words py-2 pr-3 text-ink">
                      {line.description}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums text-ink">
                      {formatQuantity(
                        line.quantityHundredths,
                        language === "es" ? "," : ".",
                      )}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums text-ink">
                      {money(line.unitMinor)}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums text-ink">
                      {line.vatTreatment === "no_vat"
                        ? "—"
                        : `${percentOf.get(line.vatTreatment) ?? 0} %`}
                    </td>
                    <td className="py-2 text-right tabular-nums text-ink">
                      {money(line.amountMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="ml-auto mt-6 max-w-sm space-y-1 text-sm leading-6">
            <div className="flex justify-between gap-6">
              <dt className="text-ink">{t.base}</dt>
              <dd className="tabular-nums text-ink">
                {money(invoice.baseMinor)}
              </dd>
            </div>
            {vatGroups.map((group) => (
              <div key={group.treatment} className="flex justify-between gap-6">
                <dt className="text-ink">
                  {group.treatment === "no_vat"
                    ? t.noVatOn(money(group.baseMinor))
                    : t.vatOn(group.percent, money(group.baseMinor))}
                </dt>
                <dd className="tabular-nums text-ink">
                  {money(group.vatMinor)}
                </dd>
              </div>
            ))}
            <div className="flex justify-between gap-6 font-semibold text-navy">
              <dt>{t.total}</dt>
              <dd className="tabular-nums">{money(invoice.totalMinor)}</dd>
            </div>
            {invoice.withholdingMinor !== 0 ? (
              <div className="flex justify-between gap-6">
                <dt className="text-ink">
                  {t.withholding(invoice.withholdingPercent)}
                </dt>
                <dd className="tabular-nums text-ink">
                  {money(-invoice.withholdingMinor)}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-6 border-t-2 border-navy pt-2 text-base font-extrabold text-navy">
              <dt>{t.payable}</dt>
              <dd className="tabular-nums">{money(invoice.payableMinor)}</dd>
            </div>
          </dl>

          {invoice.legalNote ? (
            <p className="mt-8 break-words text-sm leading-6 text-ink">
              {invoice.legalNote}
            </p>
          ) : null}
          {invoice.issuer.payment_note ? (
            <p className="mt-4 break-words text-sm leading-6 text-muted">
              {invoice.issuer.payment_note}
            </p>
          ) : null}
        </article>

        <div className="print:hidden">
          <SendInvoiceForm
            locale={locale}
            invoiceId={invoice.id}
            lastRecipient={emails[0]?.recipient ?? ""}
            sent={emails.map((email) =>
              invoicesText[language].email.sentTo(
                email.recipient,
                formatDate(email.sentAt, language),
              ),
            )}
          />
        </div>

        <div className="print:hidden">
          <DeleteInvoiceForm locale={locale} invoiceId={invoice.id} />
        </div>
      </div>
    </AppShell>
  );
}
