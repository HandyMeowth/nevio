import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LegalLinks } from "@/components/legal/LegalPage";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { landingText } from "@/lib/i18n/landing";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: {
    absolute: "NEVIO — Your financial life, under control",
  },
};

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const locale = await requestLocale();
  const t = landingText[locale];
  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={t.tabTitle} />
      <MarketingHeader createAccount={t.createAccount} signIn={t.signIn} />
      <main id="main" lang={locale} className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <section>
          <p className="text-sm font-medium text-brand-action">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold leading-[1.05] tracking-tight text-navy sm:text-6xl">{t.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{t.lede}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className={buttonClassName("primary", "h-12 bg-sage px-6 hover:bg-sage-ink")}>
              {t.createAnAccount}
            </Link>
            <Link href="/sign-in" className={buttonClassName("secondary", "h-12 px-6")}>
              {t.signIn}
            </Link>
          </div>
        </section>

        <aside className="rounded-3xl bg-navy p-6 text-white">
          <h2 className="text-2xl font-semibold">{t.todayTitle}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-white/80">
            {t.today.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <h2 className="mt-8 text-2xl font-semibold">{t.laterTitle}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-white/80">
            {t.later.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </aside>
      </main>

      <section aria-labelledby="questions-heading" lang={locale} className="mt-20">
        <h2 id="questions-heading" className="text-3xl font-semibold tracking-tight text-navy">
          {t.questionsTitle}
        </h2>
        <p className="mt-3 max-w-2xl text-muted">{t.questionsNote}</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {t.questions.map((question, index) => (
            <li key={question.title} className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-navy">0{index + 1}</p>
              <h3 className="mt-3 text-2xl font-semibold text-navy">{question.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{question.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer lang={locale} className="mt-16 border-t border-line pt-6 text-sm leading-6 text-muted">
        <p>{t.footerProduct}</p>
        <p className="mt-1">
          <Link href="/brand" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.brand}
          </Link>
        </p>
        <p className="mt-1">{t.footerEstimates}</p>
        <p className="mt-1">
          <LegalLinks locale={locale} />
        </p>
      </footer>
    </div>
  );
}
