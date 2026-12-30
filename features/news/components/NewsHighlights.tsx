import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { ruleChanges } from "@/features/taxes/rules/changes";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { newsText } from "@/lib/i18n/news";

/**
 * The latest changes from the official sources and the newsletter sign-up, side by side. Shared by
 * the panel overview, the demo and the home page, so the news looks the same everywhere.
 */
export function NewsHighlights({ locale, limit = 3, defaultEmail, headingLevel = "h2", compact = false }: { locale: UiLocale; limit?: number; defaultEmail?: string; headingLevel?: "h2" | "h3"; /** Dates and titles only, with no introduction: for a screen that has its own subject. */ compact?: boolean }) {
  const t = newsText[locale];
  const latest = ruleChanges().slice(0, limit);
  const Heading = headingLevel;
  return (
    <section aria-labelledby="news-heading" className="@container">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Heading id="news-heading" className="flex items-center gap-2 text-lg font-semibold text-navy">
            <Newspaper aria-hidden="true" className="h-5 w-5 text-brand-action" />
            {t.highlightsTitle}
          </Heading>
          {compact ? null : <p className="mt-1 text-sm leading-6 text-muted">{t.highlightsIntro}</p>}
        </div>
        <Link href="/novedades" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
          {t.seeAll}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-4 grid items-start gap-4 @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <ul className="space-y-3">
          {latest.map((change) => (
            <li key={change.id}>
              <Link href={`/novedades#${change.id}`} className="block rounded-card border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-action/40">
                <p className="text-xs font-semibold text-brand-action">{formatDate(change.date, locale)}</p>
                <p className="mt-1 font-semibold leading-6 text-navy">{change.title[locale]}</p>
                {compact ? null : (
                  <div className="mt-2 rounded-control bg-brand-soft/60 px-3 py-2 text-sm leading-6 text-navy">
                    <p className="line-clamp-2">
                      <span className="font-semibold">{t.effect}:</span> {change.effect[locale]}
                    </p>
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <NewsletterForm locale={locale} defaultEmail={defaultEmail} />
      </div>
    </section>
  );
}
