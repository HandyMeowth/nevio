import { Card } from "@/components/ui/card";
import type { BusinessPeriodSummary } from "@/features/finance/business-totals";
import type { BusinessInvoiceSummary } from "@/features/finance/invoice-amounts";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { taxesText } from "@/lib/i18n/taxes";

export function BusinessTotalsCard({
  summary,
  invoices,
  message,
  locale,
}: {
  summary: BusinessPeriodSummary | null;
  invoices: BusinessInvoiceSummary | null;
  message: string | null;
  locale: string;
}) {
  const language = uiLocale(locale);
  const t = taxesText[language].totals;
  const money = (minor: number, currency: string) => formatMoney(minor, currency, language);
  const outflowLines: { label: string; key: "expensesMinor" | "taxSocialMinor" | "financingMinor" | "uncategorizedMinor" }[] = [
    { label: t.expenses, key: "expensesMinor" },
    { label: t.taxSocial, key: "taxSocialMinor" },
    { label: t.financing, key: "financingMinor" },
    { label: t.uncategorized, key: "uncategorizedMinor" },
  ];
  const invoiceLines: { label: string; minor: number }[] = invoices
    ? [
        { label: t.receipts, minor: invoices.inflowBaseMinor },
        { label: t.vatCharged, minor: invoices.vatChargedMinor },
        { label: t.withheld, minor: invoices.withholdingMinor },
        { label: t.payments, minor: invoices.outflowBaseMinor },
        { label: t.vatPaid, minor: invoices.vatPaidMinor },
      ]
    : [];
  return (
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">{t.title}</h2>
      <p className="mt-2 text-sm text-muted">
        {formatDate("2026-01-01", language)} – {formatDate("2026-12-31", language)}
      </p>
      {message ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {summary ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm leading-6 text-ink">
            {t.businessMovements} <span className="font-semibold text-navy tabular-nums">{summary.businessMovements}</span>
          </p>
          <p className="text-sm leading-6 text-ink">
            {t.notReviewed} <span className="font-semibold text-navy tabular-nums">{summary.unreviewedMovements}</span>
          </p>
          {summary.currencies.length === 0 ? (
            <p className="text-sm leading-6 text-ink">{t.none}</p>
          ) : (
            summary.currencies.map((row) => (
              <div key={row.currency} className="space-y-3">
                <h3 className="text-lg font-semibold text-navy">{row.currency}</h3>
                <p className="text-sm leading-6 text-ink">
                  {t.inflows}{" "}
                  <span className="font-semibold text-navy tabular-nums">{money(row.incomeMinor, row.currency)}</span>
                </p>
                <div>
                  <h4 className="text-sm font-semibold text-navy">{t.outflowsTitle}</h4>
                  <ul className="mt-2 space-y-1 text-sm leading-6 text-ink">
                    {outflowLines.map((line) => (
                      <li key={line.key} className="flex justify-between gap-4">
                        <span>{line.label}</span>
                        <span className="font-semibold text-navy tabular-nums">{money(row[line.key], row.currency)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-sm leading-6 text-ink">
                  {t.refunds} <span className="font-semibold text-navy tabular-nums">{money(row.refundsMinor, row.currency)}</span>
                </p>
              </div>
            ))
          )}
        </div>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-ink">
        {t.note}
      </p>
      {invoices ? (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-lg font-semibold text-navy">{t.withoutVatTitle}</h3>
          <p className="mt-2 text-sm leading-6 text-ink">
            {t.withDetails} <span className="font-semibold text-navy tabular-nums">{invoices.completeMovements}</span>
          </p>
          <p className="text-sm leading-6 text-ink">
            {t.withoutDetails} <span className="font-semibold text-navy tabular-nums">{invoices.incompleteMovements}</span>
          </p>
          {invoices.otherCurrencyMovements > 0 ? (
            <p className="text-sm leading-6 text-ink">
              {t.otherCurrency} <span className="font-semibold text-navy tabular-nums">{invoices.otherCurrencyMovements}</span>
            </p>
          ) : null}
          <ul className="mt-3 space-y-1 text-sm leading-6 text-ink">
            {invoiceLines.map((line) => (
              <li key={line.label} className="flex justify-between gap-4">
                <span>{line.label}</span>
                <span className="font-semibold text-navy tabular-nums">{money(line.minor, "EUR")}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-ink">
            {t.estimateNote}
          </p>
        </div>
      ) : null}
    </Card>
  );
}
