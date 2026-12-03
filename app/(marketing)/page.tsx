import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BarChart3, Coins, FileText, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LegalLinks } from "@/components/legal/LegalPage";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { landingText } from "@/lib/i18n/landing";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: {
    absolute: "NEVIO: tus impuestos de autónomo, bajo control",
  },
  description:
    "NEVIO es un copiloto financiero y fiscal para autónomos en España: estimaciones del Modelo 130 y 303, cuota de autónomos, ficheros para la AEAT y facturas. Sus cifras son estimaciones y no presenta nada por ti.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

const tileIcons = [BarChart3, Coins, FileText, Sparkles] as const;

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

      <main id="main" lang={locale}>
        <section className="relative mt-8 overflow-hidden rounded-[2rem] bg-gradient-to-br from-white via-lavender to-brand-soft px-6 py-10 shadow-card sm:px-10 lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-8 lg:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-brand-soft blur-2xl" />
          <div className="relative mx-auto w-44 sm:w-56 lg:mx-0 lg:w-full lg:max-w-sm">
            <Image
              src="/brand/mascot/nevio-beaver-confident.png"
              alt={t.mascotAlt}
              width={584}
              height={900}
              priority
              sizes="(min-width: 1024px) 24rem, 14rem"
              className="h-auto w-full drop-shadow-[0_24px_30px_rgba(77,34,199,0.22)]"
            />
          </div>
          <div className="relative mt-8 lg:mt-0">
            <p className="inline-flex rounded-pill bg-white/80 px-3 py-1 text-xs font-semibold text-brand-action shadow-sm">{t.product}</p>
            <div className="mt-5">
              <Logo markSize={64} />
            </div>
            <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl">{t.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{t.lede}</p>
            <ul className="mt-7 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {t.tiles.map((label, index) => {
                const Icon = tileIcons[index];
                return (
                  <li key={label} className="flex flex-col items-center gap-2 rounded-2xl bg-white/70 px-2 py-3 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-action">
                      <Icon aria-hidden="true" strokeWidth={2.25} className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-semibold leading-5 text-navy">{label}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/sign-up" className={buttonClassName("primary", "h-12 px-7 text-base")}>
                {t.createAnAccount}
              </Link>
              <Link href="/sign-in" className={buttonClassName("secondary", "h-12 px-7 text-base")}>
                {t.signIn}
              </Link>
            </div>
            <p className="mt-4 text-sm font-medium text-muted">{t.eyebrow}</p>
          </div>
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-card">
            <h2 className="text-2xl font-bold tracking-tight text-navy">{t.todayTitle}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-ink">
              {t.today.map((line) => (
                <li key={line} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sage" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-sidebar p-6 text-white shadow-card">
            <h2 className="text-2xl font-bold tracking-tight">{t.laterTitle}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-white/80">
              {t.later.map((line) => (
                <li key={line} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-white/40" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <section aria-labelledby="questions-heading" lang={locale} className="mt-16">
        <h2 id="questions-heading" className="text-3xl font-bold tracking-tight text-navy">
          {t.questionsTitle}
        </h2>
        <p className="mt-3 max-w-2xl text-muted">{t.questionsNote}</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {t.questions.map((question, index) => (
            <li key={question.title} className="rounded-3xl border border-line bg-surface p-6 shadow-card">
              <p className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-sm font-bold text-brand-action">0{index + 1}</p>
              <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">{question.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{question.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer lang={locale} className="mt-16 border-t border-line pt-6 text-sm leading-6 text-muted">
        <p>{t.footerProduct}</p>
        <p className="mt-1">{t.footerEstimates}</p>
        <p className="mt-1">
          <Link href="/calculadoras" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.calculators}
          </Link>
        </p>
        <p className="mt-1">
          <Link href="/reglas" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.rules}
          </Link>
          {" · "}
          <Link href="/precios" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.prices}
          </Link>
        </p>
        <p className="mt-1">
          <LegalLinks locale={locale} />
        </p>
      </footer>
    </div>
  );
}
