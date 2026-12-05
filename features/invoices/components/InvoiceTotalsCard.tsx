import type { InvoiceTotals } from "@/features/invoices/totals";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoiceViewText } from "@/lib/i18n/invoice-view";
import { invoicesText } from "@/lib/i18n/invoices";
import type { UiLocale } from "@/lib/i18n/locale";

/** What was invoiced, collected and is still owed this year, as one bar. Counting only: no tax figure. */
export function InvoiceTotalsCard({ totals, locale }: { totals: InvoiceTotals; locale: UiLocale }) {
  const t = invoicesText[locale].totals;
  const v = invoiceViewText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const whole = Math.max(1, totals.collectedMinor + totals.pendingMinor);
  const collectedPart = Math.round((totals.collectedMinor / whole) * 100);
  return (
    <section aria-labelledby="invoice-totals-heading" className="rounded-[1.75rem] bg-navy p-6 text-white shadow-card sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="invoice-totals-heading" className="text-sm font-medium text-white/70">
            {t.title(totals.year)} · {t.invoiced}
          </h2>
          <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">{money(totals.invoicedMinor)}</p>
        </div>
        <p className="rounded-pill bg-white/10 px-3 py-1 text-sm font-semibold ring-1 ring-white/15">{v.collectedShare(collectedPart)}</p>
      </div>
      <div className="mt-6 flex h-4 overflow-hidden rounded-pill bg-white/10" aria-hidden="true">
        <div className="bg-[#34d399]" style={{ width: `${collectedPart}%` }} />
        <div className="bg-coral" style={{ width: `${100 - collectedPart}%` }} />
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-card bg-white/5 p-4 ring-1 ring-white/10">
          <dt className="flex items-center gap-2 text-sm text-white/70">
            <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
            {t.collected}
          </dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{money(totals.collectedMinor)}</dd>
        </div>
        <div className="rounded-card bg-white/5 p-4 ring-1 ring-white/10">
          <dt className="flex items-center gap-2 text-sm text-white/70">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" />
            {t.pending}
          </dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{money(totals.pendingMinor)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-5 text-white/65">
        {totals.pendingCount > 0 && totals.oldestPendingOn ? t.pendingNote(totals.pendingCount, formatDate(totals.oldestPendingOn, locale)) : t.allPaid} {t.note}
      </p>
    </section>
  );
}
