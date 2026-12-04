import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BarChart3, CalendarClock, Calculator, Coins, FileDown, FileText, Paperclip, PiggyBank, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LegalLinks } from "@/components/legal/LegalPage";
import { legalOwner } from "@/lib/legal/owner";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { SetAsideCalculator } from "@/features/calculators/components/SetAsideCalculator";
import { landingText } from "@/lib/i18n/landing";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: {
    absolute: "NEVIO: tus impuestos de autónomo, sin pagar de más",
  },
  description:
    "Importa los movimientos de tu banco y NEVIO prepara tu Modelo 303 y tu Modelo 130, te dice cuánto apartar y te señala a qué puedes tener derecho. Cada cifra con su fuente oficial. Tú presentas en la Sede de la AEAT.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

const tileIcons = [BarChart3, Coins, FileText, Sparkles] as const;

// One icon per tile of "what you get", in the order of the list.
const featureIcons = [Calculator, PiggyBank, FileDown, FileText, Paperclip, CalendarClock, ShieldCheck, Sparkles];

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
      <MarketingHeader createAccount={t.createAccount} signIn={t.signIn} demo={t.demoTab} locale={locale} />

      <main id="main" lang={locale}>
        <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-white via-lavender to-brand-soft px-5 py-8 shadow-card sm:mt-8 sm:px-10 sm:py-10 lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-8 lg:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-brand-soft blur-2xl" />
          <div className="relative mx-auto w-32 sm:w-56 lg:mx-0 lg:w-full lg:max-w-sm">
            <Image
              src="/brand/mascot/nevio-beaver-confident.png"
              alt={t.mascotAlt}
              width={584}
              height={900}
              priority
              sizes="(min-width: 1024px) 24rem, 8rem"
              className="h-auto w-full drop-shadow-[0_24px_30px_rgba(77,34,199,0.22)]"
            />
          </div>
          <div className="relative mt-6 lg:mt-0">
            <p className="inline-flex rounded-pill bg-white/80 px-3 py-1 text-xs font-semibold text-brand-action shadow-sm">{t.product}</p>
            {/* The logo is already in the header: on a phone it would only push the title down. */}
            <div className="mt-5 hidden sm:block">
              <Logo markSize={64} />
            </div>
            <h1 className="mt-5 max-w-xl text-[1.75rem] font-semibold leading-[1.12] tracking-tight text-navy sm:mt-6 sm:text-5xl">{t.title}</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted sm:mt-5 sm:text-lg sm:leading-8">{t.lede}</p>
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
              <Link href="/demo" className={buttonClassName("secondary", "h-12 px-7 text-base")}>
                {t.seeDemo}
              </Link>
              <a href="#demo" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
                {t.tryNow}
              </a>
            </div>
            <p className="mt-4 text-sm font-medium text-muted">{t.priceLine}</p>
          </div>
        </section>

        <section id="demo" aria-labelledby="demo-heading" className="mt-12 scroll-mt-6 rounded-[2rem] border border-line bg-surface p-6 shadow-card sm:p-10">
          <p className="inline-flex rounded-pill bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-action">{t.demoEyebrow}</p>
          <h2 id="demo-heading" className="mt-4 text-3xl font-semibold tracking-tight text-navy">
            {t.demoTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{t.demoIntro}</p>
          <div className="mt-8 max-w-3xl">
            <SetAsideCalculator locale={locale} />
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/sign-up" className={buttonClassName("primary", "h-12 px-7 text-base")}>
              {t.createAnAccount}
            </Link>
            <p className="text-sm leading-6 text-muted">
              {t.demoMore}{" "}
              {t.demoOthers.map((item, index) => (
                <span key={item.href}>
                  {index > 0 ? " · " : ""}
                  <Link href={item.href} className="font-semibold text-navy underline decoration-line underline-offset-4">
                    {item.label}
                  </Link>
                </span>
              ))}
            </p>
          </div>
        </section>

        <section aria-labelledby="rights-heading" className="mt-16">
          <h2 id="rights-heading" className="text-3xl font-bold tracking-tight text-navy">
            {t.rightsTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.rightsIntro}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {t.rights.map((right) => (
              <li key={right.title} className="rounded-3xl border border-line bg-surface p-6 shadow-card">
                <h3 className="text-xl font-bold tracking-tight text-navy">{right.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{right.text}</p>
                <Link href={right.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-action underline decoration-line underline-offset-4">
                  {right.link}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="steps-heading" className="mt-16">
          <h2 id="steps-heading" className="text-3xl font-bold tracking-tight text-navy">
            {t.stepsTitle}
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {t.steps.map((step, index) => (
              <li key={step.title} className="rounded-3xl border border-line bg-surface p-6 shadow-card">
                <p className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-sm font-bold text-brand-action">0{index + 1}</p>
                <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="today-heading" className="mt-16">
          <h2 id="today-heading" className="text-3xl font-bold tracking-tight text-navy">
            {t.todayTitle}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {t.today.map((item, index) => {
              const Icon = featureIcons[index % featureIcons.length] ?? Sparkles;
              return (
                <li key={item.title} className="rounded-3xl border border-line bg-surface p-5 shadow-card">
                  <span aria-hidden="true" className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand-action">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold tracking-tight text-navy">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{item.text}</p>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-sm leading-6 text-muted">{t.limits.join(" · ")}.</p>
        </section>

        <section aria-labelledby="countries-heading" className="mt-16 overflow-hidden rounded-3xl bg-sidebar p-6 text-white shadow-card sm:p-8">
          <h2 id="countries-heading" className="text-2xl font-bold tracking-tight">
            {t.countriesTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-white/85">{t.countriesBody}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {t.countries.map((country) => (
              <li
                key={country.name}
                className={`rounded-2xl border px-4 py-3 ${country.live ? "border-white/25 bg-white/10" : "border-white/10"}`}
              >
                <p className="text-base font-semibold text-white">{country.name}</p>
                <p className={`mt-0.5 text-xs font-medium ${country.live ? "text-sage" : "text-white/55"}`}>{country.state}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-white/60">{t.countriesNote}</p>
          <p className="mt-2 text-sm leading-6 text-white/80">
            {t.countriesAsk}{" "}
            <a href={`mailto:${legalOwner.email}?subject=NEVIO`} className="font-semibold text-white underline decoration-white/40 underline-offset-4">
              {t.countriesAskLink}
            </a>
          </p>
        </section>

        <section className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-card">
            <h2 className="text-2xl font-bold tracking-tight text-navy">{t.rulesTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-ink">{t.rulesBody}</p>
            <Link href="/reglas" className={buttonClassName("secondary", "mt-5")}>
              {t.rulesLink}
            </Link>
          </div>
          <div className="rounded-3xl border border-line bg-brand-soft/60 p-6 shadow-card">
            <h2 className="text-2xl font-bold tracking-tight text-navy">{t.pricesTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-ink">{t.pricesBody}</p>
            <Link href="/precios" className={buttonClassName("primary", "mt-5")}>
              {t.pricesLink}
            </Link>
          </div>
        </section>
      </main>

      <footer lang={locale} className="mt-16 border-t border-line pt-6 text-sm leading-6 text-muted">
        <p>{t.footerProduct}</p>
        <p className="mt-1">{t.footerEstimates}</p>
        <p className="mt-1">
          <Link href="/calculadoras" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.calculators}
          </Link>
          {" · "}
          <Link href="/guias" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.guides}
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
