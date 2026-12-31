import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import Link from "next/link";
import { listNewsletterIssues } from "@/features/news/issues";
import { formatDate } from "@/lib/i18n/format";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { newsText } from "@/lib/i18n/news";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Newsletters NEVIO",
  description: "NEVIO Fiscal, monthly on the first Tuesday. NEVIO Barcelona and NEVIO Madrid, every Thursday in English for expats.",
  alternates: { canonical: "/newsletter" },
  robots: { index: true, follow: true },
};

type SearchParams = Promise<{ suscripcion?: string; utm_source?: string | string[] }>;

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const locale = await requestLocale();
  const t = newsText[locale];
  const params = await searchParams;
  const rawSource = Array.isArray(params.utm_source) ? params.utm_source[0] : params.utm_source;
  const issues = await listNewsletterIssues();
  const banner = params.suscripcion === "caducada" ? t.expired : params.suscripcion === "error" ? t.confirmFailed : null;
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${t.pageTitle} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.pageTitle}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.pagePromise}</p>
        </header>
        {banner ? (
          <p role="status" className="rounded-card bg-coral-soft px-4 py-3 text-sm text-coral-ink">
            {banner}
          </p>
        ) : null}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-navy">{t.fiscalCardTitle}</h2>
          <p className="text-base leading-7 text-muted">{t.fiscalCardBody}</p>
          <NewsletterForm locale={locale} profile edition="fiscal" source={rawSource ?? ""} />
          {issues.length > 0 ? (
            <section>
              <h3 className="text-2xl font-bold tracking-tight text-navy">{t.issuesTitle}</h3>
              <ul className="mt-4 divide-y divide-line rounded-card border border-line bg-white">
                {issues.map((issue) => (
                  <li key={issue.issueDay}>
                    <Link href={`/newsletter/${issue.issueDay}`} className="flex items-center justify-between gap-3 px-5 py-4 text-base font-semibold text-navy hover:text-brand-action">
                      <span>{t.issueOf(formatDate(issue.issueDay, locale))}</span>
                      <span aria-hidden="true" className="text-brand-action">
                        &rarr;
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </section>
        <section className="space-y-4" lang="en">
          <h2 className="text-2xl font-semibold tracking-tight text-navy">{t.barcelonaCardTitle}</h2>
          <p className="text-base leading-7 text-muted">{t.barcelonaCardBody}</p>
          <NewsletterForm locale="en" edition="barcelona" source={rawSource ?? ""} />
        </section>
        <section className="space-y-4" lang="en">
          <h2 className="text-2xl font-semibold tracking-tight text-navy">{t.madridCardTitle}</h2>
          <p className="text-base leading-7 text-muted">{t.madridCardBody}</p>
          <NewsletterForm locale="en" edition="madrid" source={rawSource ?? ""} />
        </section>
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
