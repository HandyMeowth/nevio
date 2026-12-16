import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { buttonClassName } from "@/components/ui/button";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { formatDate } from "@/lib/i18n/format";
import { newsText } from "@/lib/i18n/news";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Newsletter confirmada",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}

function deadlineLine(item: ReturnType<typeof upcomingDeadlines>[number], locale: "es" | "en"): string {
  const from = formatDate(item.opensOn, locale);
  const due = formatDate(item.dueOn, locale);
  return locale === "es"
    ? `Modelo ${item.model}, ${item.period.quarter}.º trimestre de ${item.period.fiscalYear}: del ${from} al ${due}`
    : `Modelo ${item.model}, Q${item.period.quarter} ${item.period.fiscalYear}: ${from} to ${due}`;
}

async function Content() {
  const locale = await requestLocale();
  const t = newsText[locale];
  await connection();
  const deadlines = upcomingDeadlines(todayIso(new Date(), "Europe/Madrid"));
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
                <li key={`${item.model}-${item.period.fiscalYear}-${item.period.quarter}`} className="rounded-card border border-line bg-surface px-4 py-3 text-sm leading-6 text-navy">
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
