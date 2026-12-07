import Link from "next/link";
import type { AnnualVatSummary } from "@/features/taxes/modelo390";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { modelo390Text } from "@/lib/i18n/modelo390";

/** The annual VAT summary, the same card in the app and in the demo. */
export function Modelo390Card({ summary, locale }: { summary: AnnualVatSummary; locale: UiLocale }) {
  const t = modelo390Text[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const row = "flex items-baseline justify-between gap-4 py-2 text-sm";
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="text-lg font-semibold text-navy">{t.title}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-navy">{t.charged}</h3>
          <div className="mt-2 divide-y divide-line">
            <div className={`${row} text-xs font-semibold text-muted`}>
              <span className="flex-1" />
              <span className="w-28 text-right">{t.base}</span>
              <span className="w-24 text-right">{t.vat}</span>
            </div>
            {summary.charged.map((line) => (
              <div key={line.rate} className={row}>
                <span className="flex-1 text-ink">{t.rate(line.rate)}</span>
                <span className="w-28 text-right tabular-nums">{money(line.baseMinor)}</span>
                <span className="w-24 text-right tabular-nums">{money(line.vatMinor)}</span>
              </div>
            ))}
            <div className={`${row} font-semibold text-navy`}>
              <span className="flex-1">{t.chargedTotal}</span>
              <span className="w-24 text-right tabular-nums">{money(summary.chargedTotalMinor)}</span>
            </div>
            <div className={row}>
              <span className="flex-1 text-ink">{t.deductible}</span>
              <span className="w-28 text-right tabular-nums">{money(summary.deductibleBaseMinor)}</span>
              <span className="w-24 text-right tabular-nums">{money(summary.deductibleVatMinor)}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-navy">{t.quarters}</h3>
          <div className="mt-2 divide-y divide-line">
            {summary.quarters.map((item, index) => {
              const result = item?.boxes["71"] ?? null;
              return (
                <div key={index} className={row}>
                  <span className="flex-1 text-ink">{t.quarter(index + 1)}</span>
                  {result === null ? (
                    <span className="text-muted">{t.missing}</span>
                  ) : (
                    <span className="text-right tabular-nums">
                      {money(Math.abs(result))} <span className="text-xs text-muted">{result >= 0 ? t.toPay : t.credit}</span>
                    </span>
                  )}
                </div>
              );
            })}
            <div className={`${row} font-semibold text-navy`}>
              <span className="flex-1">{t.paid}</span>
              <span className="tabular-nums">{money(summary.paidMinor)}</span>
            </div>
            {summary.endOfYearCreditMinor > 0 ? (
              <div className={row}>
                <span className="flex-1 text-ink">{t.endCredit}</span>
                <span className="tabular-nums">{money(summary.endOfYearCreditMinor)}</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <ul className="mt-5 list-disc space-y-1 pl-5 text-xs leading-5 text-muted">
        {t.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <Link href="/guias/modelo-390-annual-vat-summary" className="mt-3 inline-block text-sm font-semibold text-brand-action">
        {t.guide}
      </Link>
    </section>
  );
}
