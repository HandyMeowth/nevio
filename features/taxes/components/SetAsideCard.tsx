import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { overviewText } from "@/lib/i18n/overview";
import type { SetAsideEstimate } from "@/features/taxes/set-aside";
import { shownReserve } from "@/features/taxes/regime-view";

/** One figure, read at a glance: the total, how it splits, and the long explanation out of the way. */
export function SetAsideCard({
  estimate,
  message,
  locale,
  incomeTax = true,
  vat = true,
  vatCaution = false,
}: {
  estimate: SetAsideEstimate | null;
  message: string | null;
  locale: string;
  /** Under módulos the reserve is the quarter's VAT. The income-tax part is not shown. */
  incomeTax?: boolean;
  /** Outside the general VAT regime the reserve drops the VAT part. */
  vat?: boolean;
  /** Null and unknown still show the VAT, with a line that the 303 is only right in the general regime. */
  vatCaution?: boolean;
}) {
  if (!estimate && !message) {
    return null;
  }
  const language = uiLocale(locale);
  const t = overviewText[language].setAside;
  const money = (minor: number) => formatMoney(minor, "EUR", language);
  const amount = estimate ? shownReserve(estimate, incomeTax ? null : "modules", vat ? null : "recargo_equivalencia") : null;
  // The share of each part of the bar. A total of zero shows an even, muted bar.
  const total = estimate ? (vat ? estimate.vatMinor : 0) + (incomeTax ? estimate.incomeTaxMinor : 0) : 0;
  const vatShare = total > 0 && estimate && vat ? Math.round((estimate.vatMinor / total) * 100) : 50;
  const parts = estimate
    ? [
        ...(vat
          ? [{ key: "vat", label: t.vatLabel, when: t.quarterLabel(estimate.period.quarter), value: estimate.vatMinor, dot: "bg-brand-action" }]
          : []),
        ...(incomeTax
          ? [{ key: "tax", label: t.incomeTaxLabel, when: t.sinceLabel, value: estimate.incomeTaxMinor, dot: "bg-accent" }]
          : []),
      ]
    : [];

  return (
    <Card className="overflow-hidden p-0">
      <div className="bg-gradient-to-br from-brand-soft/70 via-surface to-surface p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-action">{t.estimate}</p>
        <h2 className="mt-2 text-lg font-semibold text-muted">{t.title}</h2>
        {message ? (
          <p className="mt-3 text-sm leading-6 text-danger" role="alert">
            {translateMessage(message, language)}
          </p>
        ) : null}
        {estimate && amount !== null ? (
          <>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-navy tabular-nums sm:text-6xl">{money(amount)}</p>

            {incomeTax && vat ? (
              <div aria-hidden="true" className="mt-5 flex h-2 overflow-hidden rounded-pill bg-line">
                <span className="bg-brand-action" style={{ width: `${vatShare}%` }} />
                <span className="flex-1 bg-accent" />
              </div>
            ) : null}

            <dl className={`grid gap-3 sm:grid-cols-2 ${incomeTax ? "mt-4" : "mt-5"}`}>
              {parts.map((part) => (
                <div key={part.key} className="rounded-card border border-line bg-surface p-4">
                  <dt className="flex items-center gap-2 text-sm font-semibold text-navy">
                    <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${part.dot}`} />
                    {part.label}
                    <span className="font-normal text-muted">· {part.when}</span>
                  </dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight text-navy tabular-nums">{money(part.value)}</dd>
                </div>
              ))}
            </dl>
            {incomeTax ? null : (
              <Link href="/taxes" className="mt-4 inline-block text-sm leading-6 text-ink underline decoration-line underline-offset-4">
                {t.modulesReserve}
              </Link>
            )}
            {vat && vatCaution ? <p className="mt-4 text-sm leading-6 text-ink">{t.vatCaution}</p> : null}
          </>
        ) : null}
      </div>

      {estimate ? (
        <div className="border-t border-line px-5 py-4 sm:px-6">
          <details className="group">
            <summary className="cursor-pointer list-none text-sm font-semibold text-navy underline decoration-line underline-offset-4 marker:hidden">
              {t.how}
            </summary>
            <div className="mt-3 space-y-2 text-sm leading-6 text-muted">
              {vat ? (
                <p>
                  {t.vat(
                    estimate.period.quarter,
                    formatDate(estimate.period.quarterFrom, language),
                    formatDate(estimate.period.quarterTo, language),
                    money(estimate.detail.vatChargedMinor),
                    money(estimate.detail.vatPaidMinor),
                  )}
                  .
                </p>
              ) : null}
              {incomeTax ? (
                <p>
                  {t.incomeTax(
                    estimate.incomeTaxPercent,
                    money(estimate.detail.incomeMinor),
                    money(estimate.detail.expensesMinor),
                    money(estimate.detail.withholdingsMinor),
                  )}
                  .
                </p>
              ) : null}
              <p>
                {incomeTax ? <>{t.note} </> : null}
                {t.leftOut} <span className="font-semibold tabular-nums">{estimate.missingDetails}</span>.
              </p>
            </div>
          </details>
          <Link href="/taxes" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-action underline decoration-line underline-offset-4">
            {t.link}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </Card>
  );
}
