import Link from "next/link";
import type { AnnualVatSummary } from "@/features/taxes/modelo390";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { modelo390Text } from "@/lib/i18n/modelo390";

/** The annual VAT summary, the same card in the app and in the demo. */
const rateBoxes: Record<number, string> = { 4: "01 · 02", 10: "03 · 04", 21: "05 · 06" };
const row = "flex items-baseline justify-between gap-4 py-2 text-sm";

function AmountRow({ label, boxes, base, vat }: { label: string; boxes: string; base: string; vat: string }) {
  return (
    <div className={row}>
      <span className="flex-1 text-ink">
        {label}
        <span className="block text-xs text-muted">{boxes}</span>
      </span>
      <span className="w-28 text-right tabular-nums">{base}</span>
      <span className="w-24 text-right tabular-nums">{vat}</span>
    </div>
  );
}

export function Modelo390Card({ summary, locale }: { summary: AnnualVatSummary; locale: UiLocale }) {
  const t = modelo390Text[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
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
              <AmountRow key={line.rate} label={t.rate(line.rate)} boxes={t.boxes(rateBoxes[line.rate])} base={money(line.baseMinor)} vat={money(line.vatMinor)} />
            ))}
            {summary.euServices.vatMinor > 0 ? (
              <AmountRow label={t.euServices} boxes={t.boxes("551 · 552")} base={money(summary.euServices.baseMinor)} vat={money(summary.euServices.vatMinor)} />
            ) : null}
            {summary.otherReverseCharge.vatMinor > 0 ? (
              <AmountRow label={t.otherReverseCharge} boxes={t.boxes("27 · 28")} base={money(summary.otherReverseCharge.baseMinor)} vat={money(summary.otherReverseCharge.vatMinor)} />
            ) : null}
            <div className={`${row} font-semibold text-navy`}>
              <span className="flex-1">
                {t.chargedTotal}
                <span className="block text-xs font-normal text-muted">{t.boxes("47")}</span>
              </span>
              <span className="w-24 text-right tabular-nums">{money(summary.chargedTotalMinor)}</span>
            </div>
          </div>

          <h3 className="mt-5 text-sm font-semibold text-navy">{t.deductibleTitle}</h3>
          <div className="mt-2 divide-y divide-line">
            <AmountRow label={t.deductible} boxes={t.totalBoxes("48 · 49")} base={money(summary.deductibleBaseMinor)} vat={money(summary.deductibleVatMinor)} />
            {summary.euServicesDeductible.vatMinor > 0 ? (
              <AmountRow label={t.euServicesDeductible} boxes={t.totalBoxes("597 · 598")} base={money(summary.euServicesDeductible.baseMinor)} vat={money(summary.euServicesDeductible.vatMinor)} />
            ) : null}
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
        {summary.euServices.vatMinor > 0 ? <li>{t.euNote}</li> : null}
      </ul>
      <Link href="/guias/modelo-390-annual-vat-summary" className="mt-3 inline-block text-sm font-semibold text-brand-action">
        {t.guide}
      </Link>
    </section>
  );
}
