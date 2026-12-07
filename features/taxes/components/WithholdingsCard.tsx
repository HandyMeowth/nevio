import type { QuarterWithholdings } from "@/features/taxes/withholdings";
import { withholdingSources } from "@/features/taxes/withholdings";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { withholdingsText } from "@/lib/i18n/withholdings";

/** Modelos 115 and 111 for the quarter, the same card in the app and in the demo. */
export function WithholdingsCard({ result, quarter, locale }: { result: QuarterWithholdings; quarter: number; locale: UiLocale }) {
  const t = withholdingsText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="text-lg font-semibold text-navy">{t.title(quarter)}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-control bg-brand-soft/50 p-4">
          <h3 className="text-sm font-semibold text-navy">{t.rentTitle}</h3>
          {result.rent.payments > 0 ? (
            <>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-navy">{money(result.rent.withholdingMinor)}</p>
              <p className="mt-1 text-sm leading-6 text-ink">{t.rent(result.rent.payments, money(result.rent.baseMinor), money(result.rent.withholdingMinor))}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-ink">{t.rentNone}</p>
          )}
        </div>
        <div className="rounded-control bg-brand-soft/50 p-4">
          <h3 className="text-sm font-semibold text-navy">{t.proTitle}</h3>
          <p className="mt-2 text-sm leading-6 text-ink">
            {result.professionals.payments > 0 ? t.pro(result.professionals.payments, money(result.professionals.paidMinor)) : t.proNone}
          </p>
        </div>
      </div>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs leading-5 text-muted">
        {t.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
        {withholdingSources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">{source.title}</a> · {source.publisher}
          </li>
        ))}
      </ul>
    </section>
  );
}
