import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BookOpen, CheckCircle2, ExternalLink } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { articles } from "@/features/guides/articles";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { ruleChanges } from "@/features/taxes/rules/changes";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { newsText } from "@/lib/i18n/news";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Novedades fiscales para autónomos, cada mes",
  description:
    "Los cambios que afectan a los autónomos en España, con su fuente oficial y lo que hizo NEVIO: IVA, IRPF, cuota, plazos y facturación. Y una newsletter mensual gratuita.",
  alternates: { canonical: "/novedades" },
  robots: { index: true, follow: true },
};

type SearchParams = Promise<{ suscripcion?: string }>;

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

function monthLabel(month: string, locale: UiLocale): string {
  const date = new Date(`${month}-01T12:00:00Z`);
  return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const locale = await requestLocale();
  const t = newsText[locale];
  const result = (await searchParams).suscripcion;
  const changes = ruleChanges();
  const months = [...new Set(changes.map((change) => change.date.slice(0, 7)))];
  const news = articles.filter((article) => article.category === "news");
  const banner = result === "ok" ? t.confirmed : result === "caducada" ? t.expired : result === "error" ? t.confirmFailed : null;
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${t.title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-10">
        <header>
          <p className="inline-flex rounded-pill bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-action">{t.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>

        <div id="newsletter" className="scroll-mt-6 space-y-3">
          {banner ? (
            <p role="status" className={`flex items-start gap-2 rounded-card px-4 py-3 text-sm ${result === "ok" ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink"}`}>
              {result === "ok" ? <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" /> : null}
              {banner}
            </p>
          ) : null}
          <NewsletterForm locale={locale} />
          <p className="text-sm leading-6 text-muted">{t.inApp}</p>
        </div>

        <section aria-labelledby="timeline-heading">
          <h2 id="timeline-heading" className="text-2xl font-bold tracking-tight text-navy">
            {t.timelineTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">{t.timelineIntro}</p>
          {months.length === 0 ? <p className="mt-4 text-sm text-muted">{t.empty}</p> : null}
          {months.map((month) => (
            <div key={month} className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-action first-letter:uppercase">{monthLabel(month, locale)}</h3>
              <ol className="mt-3 space-y-3 border-l-2 border-brand-soft pl-5">
                {changes
                  .filter((change) => change.date.startsWith(month))
                  .map((change) => (
                    <li key={change.id} className="relative rounded-card border border-line bg-surface p-5 shadow-card">
                      <span aria-hidden="true" className="absolute -left-[1.72rem] top-6 h-3 w-3 rounded-full bg-brand-action ring-4 ring-paper" />
                      <p className="text-xs font-medium text-muted">{formatDate(change.date, locale)}</p>
                      <h4 className="mt-1 text-lg font-bold tracking-tight text-navy">{change.title[locale]}</h4>
                      <p className="mt-2 text-sm leading-6 text-ink">{change.body[locale]}</p>
                      <p className="mt-3 rounded-control bg-brand-soft/60 px-3 py-2 text-sm leading-6 text-navy">
                        <span className="font-semibold">{t.effect}:</span> {change.effect[locale]}
                      </p>
                      <a href={change.source.url} rel="noopener noreferrer" target="_blank" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
                        {t.source}: {change.source.publisher}
                        <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                      </a>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </section>

        {news.length > 0 ? (
          <section>
            <h2 className="text-lg font-semibold text-navy">{t.guidesTitle}</h2>
            <ul className="mt-3 space-y-2">
              {news.map((article) => (
                <li key={article.slug}>
                  <Link href={`/guias/${article.slug}`} className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 text-sm font-semibold text-navy shadow-card hover:bg-brand-soft/40">
                    <BookOpen aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-action" />
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <Link href="/reglas" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-action">
          {t.allRules}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
