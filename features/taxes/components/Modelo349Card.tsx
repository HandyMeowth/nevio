import Link from "next/link";
import type { Modelo349Summary } from "@/features/taxes/modelo349";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { modelo349Text } from "@/lib/i18n/modelo349";

/** The quarter's intra-EU services, the same card in the app and in the demo. */
export function Modelo349Card({ summary, quarter, locale }: { summary: Modelo349Summary; quarter: number; locale: UiLocale }) {
  const t = modelo349Text[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="text-lg font-semibold text-navy">{t.title(quarter)}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      {summary.operators.length === 0 ? (
        <p className="mt-4 text-sm text-ink">{t.none}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs font-semibold text-muted">
              <tr>
                <th className="py-2 pr-4">{t.client}</th>
                <th className="py-2 pr-4">{t.vatNumber}</th>
                <th className="py-2 pr-4">{t.key}</th>
                <th className="py-2 text-right">{t.base}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {summary.operators.map((item) => (
                <tr key={`${item.key}:${item.vatNumber}`}>
                  <td className="py-2 pr-4 text-ink">{item.name}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{item.vatNumber}</td>
                  <td className="py-2 pr-4">{item.key}</td>
                  <td className="py-2 text-right tabular-nums">{money(item.baseMinor)}</td>
                </tr>
              ))}
              <tr className="font-semibold text-navy">
                <td className="py-2 pr-4" colSpan={3}>{t.total}</td>
                <td className="py-2 text-right tabular-nums">{money(summary.totalMinor)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {summary.withSpanishVat > 0 ? <p className="mt-3 text-sm text-amber-800">{t.spanishVat(summary.withSpanishVat)}</p> : null}
      {summary.acquisitionsWithoutVatNumber > 0 ? <p className="mt-3 text-sm text-amber-800">{t.withoutVatNumber(summary.acquisitionsWithoutVatNumber)}</p> : null}
      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs leading-5 text-muted">
        {t.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <Link href="/guias/invoicing-eu-clients-from-spain" className="mt-3 inline-block text-sm font-semibold text-brand-action">
        {t.guide}
      </Link>
    </section>
  );
}
