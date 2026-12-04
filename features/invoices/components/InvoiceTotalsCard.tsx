import { Card } from "@/components/ui/card";
import type { InvoiceTotals } from "@/features/invoices/totals";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoicesText } from "@/lib/i18n/invoices";
import type { UiLocale } from "@/lib/i18n/locale";

/** What was invoiced, collected and is still owed this year. Counting only: no tax figure. */
export function InvoiceTotalsCard({ totals, locale }: { totals: InvoiceTotals; locale: UiLocale }) {
  const t = invoicesText[locale].totals;
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const figures = [
    [t.invoiced, totals.invoicedMinor, "text-navy"],
    [t.collected, totals.collectedMinor, "text-sage-ink"],
    [t.pending, totals.pendingMinor, totals.pendingMinor > 0 ? "text-coral-ink" : "text-navy"],
  ] as const;
  return (
    <section aria-labelledby="invoice-totals-heading" className="space-y-4">
      <h2 id="invoice-totals-heading" className="text-2xl font-bold tracking-tight text-navy">
        {t.title(totals.year)}
      </h2>
      <dl className="grid gap-4 sm:grid-cols-3">
        {figures.map(([label, minor, tone]) => (
          <Card key={label} className="p-5">
            <dt className="text-sm font-semibold text-muted">{label}</dt>
            <dd className={`mt-3 text-3xl font-semibold tracking-tight tabular-nums ${tone}`}>{money(minor)}</dd>
          </Card>
        ))}
      </dl>
      <p className="text-sm leading-6 text-muted">
        {totals.pendingCount > 0 && totals.oldestPendingOn ? t.pendingNote(totals.pendingCount, formatDate(totals.oldestPendingOn, locale)) : t.allPaid} {t.note}
      </p>
    </section>
  );
}
