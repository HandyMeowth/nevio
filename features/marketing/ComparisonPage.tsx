import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { buttonClassName } from "@/components/ui/button";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { monthlyPriceMinor, planCurrency } from "@/features/billing/plan";
import { comparisons, fairUseNote, type Comparison } from "@/features/marketing/comparisons";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

/** A public, dated and sourced comparison of NEVIO with one competitor. */
export function ComparisonPage({ comparison, locale }: { comparison: Comparison; locale: UiLocale }) {
  const es = locale === "es";
  const price = formatMoney(monthlyPriceMinor, planCurrency, locale);
  const rows = es ? comparison.rows.es(price) : comparison.rows.en(price);
  const title = es ? `NEVIO o ${comparison.name} para autónomos` : `NEVIO or ${comparison.name} for autónomos`;
  const others = comparisons.filter((item) => item.slug !== comparison.slug);
  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{es ? "Comparativa" : "Comparison"}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{es ? comparison.intro.es : comparison.intro.en}</p>
        </header>
        <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-card">
          <table className="w-full text-sm">
            <thead className="bg-brand-soft/50 text-left text-navy">
              <tr>
                <th className="p-4" />
                <th className="p-4 font-semibold">NEVIO</th>
                <th className="p-4 font-semibold">{comparison.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.label}>
                  <th className="p-4 text-left font-semibold text-navy">{row.label}</th>
                  <td className="p-4 text-ink">{row.nevio}</td>
                  <td className="p-4 text-ink">{row.other}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-5 text-muted">
          {es ? `Consultado el ${comparison.checkedOn.es}. ` : `Checked on ${comparison.checkedOn.en}. `}
          {fairUseNote(comparison.name, es ? "es" : "en")}{" "}
          {comparison.sources.map((source, index) => (
            <span key={source.url}>
              {index > 0 ? " · " : ""}
              <a href={source.url} target="_blank" rel="noreferrer nofollow" className="underline decoration-line underline-offset-2">
                {source.label}
              </a>
            </span>
          ))}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/demo" className={buttonClassName("primary", "bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
            {es ? "Ver la demo de NEVIO" : "See NEVIO's demo"}
          </Link>
          <Link href="/sign-up" className={buttonClassName("secondary")}>
            {es ? "Crear una cuenta gratis" : "Create a free account"}
          </Link>
        </div>
        <nav aria-label={es ? "Otras comparativas" : "Other comparisons"} className="text-sm">
          <p className="font-semibold text-navy">{es ? "Otras comparativas" : "Other comparisons"}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {others.map((item) => (
              <Link key={item.slug} href={`/nevio-o-${item.slug}`} className="text-sage-ink underline underline-offset-2">
                {es ? `NEVIO o ${item.name}` : `NEVIO or ${item.name}`}
              </Link>
            ))}
          </p>
        </nav>
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
