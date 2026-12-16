import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { buttonClassName } from "@/components/ui/button";
import { nextConfirmationDeadlines, type DigestDeadline } from "@/features/news/digest";
import { todayIso } from "@/features/taxes/calendar";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { newsText } from "@/lib/i18n/news";
import { requestLocale } from "@/lib/i18n/request";

type SearchParams = Promise<{ l?: string | string[] }>;

function localeFromLink(value: string | string[] | undefined): UiLocale | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "es" || raw === "en" ? raw : null;
}

/** The language of the signed confirmation link. A direct visit, with no `l`, keeps the site language. */
async function pageLocale(searchParams: SearchParams): Promise<UiLocale> {
  const fromLink = localeFromLink((await searchParams).l);
  return fromLink ?? (await requestLocale());
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const locale = await pageLocale(searchParams);
  return {
    title: newsText[locale].confirmedTitle,
    robots: { index: false, follow: false },
  };
}

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

function deadlineLine(item: DigestDeadline, locale: UiLocale): string {
  const from = formatDate(item.opensOn, locale);
  const due = formatDate(item.dueOn, locale);
  const models = locale === "es" ? item.models : item.models.replaceAll(" y ", " and ");
  return locale === "es"
    ? `Modelo ${models}, ${item.quarter}.º trimestre de ${item.fiscalYear}: del ${from} al ${due}`
    : `Modelo ${models}, Q${item.quarter} ${item.fiscalYear}: ${from} to ${due}`;
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const locale = await pageLocale(searchParams);
  const t = newsText[locale];
  await connection();
  const deadlines = nextConfirmationDeadlines(todayIso(new Date(), "Europe/Madrid"));
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${t.confirmedTitle} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.confirmedTitle}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.confirmedIntro}</p>
        </header>
        <section aria-labelledby="deadlines-heading">
          <h2 id="deadlines-heading" className="text-lg font-semibold text-navy">
            {t.deadlinesTitle}
          </h2>
          {deadlines.length === 0 ? (
            <p className="mt-3 text-sm leading-6 text-muted">{t.noDeadline}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {deadlines.map((item) => (
                <li key={`${item.models}-${item.fiscalYear}-${item.quarter}-${item.dueOn}`} className="rounded-card border border-line bg-surface px-4 py-3 text-sm leading-6 text-navy">
                  {deadlineLine(item, locale)}
                </li>
              ))}
            </ul>
          )}
        </section>
        <Link href="/calculadoras" className={buttonClassName("primary")}>
          {t.calculators}
        </Link>
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
