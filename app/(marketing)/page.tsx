import type { Metadata } from "next";
import Image from "next/image";
import { gestorPartner } from "@/features/gestor/partner";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { readFounderPlaces } from "@/features/billing/services/founder";
import { ArrowRight, BarChart3, Camera, Share2, Smartphone, CalendarClock, Calculator, Check, Coins, FileText, PiggyBank, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { SetAsideCalculator } from "@/features/calculators/components/SetAsideCalculator";
import { landingText } from "@/lib/i18n/landing";
import { requestLocale } from "@/lib/i18n/request";
import { guidePathExists } from "@/features/guides/guides";
import { articles } from "@/features/guides/articles";
import { NewsHighlights } from "@/features/news/components/NewsHighlights";
import { MoneyFinders } from "@/components/marketing/MoneyFinders";
import { PanelShowcase } from "@/components/marketing/PanelShowcase";
import { VideoTabs } from "@/components/marketing/VideoTabs";
import { InstallBadges } from "@/features/mobile/components/InstallBadges";
import { appLandingText } from "@/lib/i18n/app-landing";
import { DemoActivitySummary, DemoQuickActions, DemoMoneySummary, DemoRetaSummary, DemoRetirementSummary, DemoTaxesSummary } from "@/features/demo/components/DemoSections";
import { demoDay } from "@/features/demo/sample";
import { demoBase } from "@/features/demo/modules";
import { todayIso } from "@/features/taxes/calendar";
import { uiLocale } from "@/lib/i18n/locale";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { productVideos, videoObject } from "@/features/marketing/videos";

export const metadata: Metadata = {
  title: {
    absolute: "NEVIO: tus impuestos de autónomo, sin pagar de más",
  },
  description:
    "Tus impuestos de autónomo en un sitio: NEVIO clasifica tus movimientos, prepara tus modelos 303 y 130 y tu Renta, y te dice cuánto apartar. Gratis para empezar.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

const tileIcons = [BarChart3, Coins, FileText, Sparkles] as const;

/**
 * The partner gestoría, shown for trust. Colaborador Social status confirmed by them on 28 December 2026.
 * Figures from Ayuda T Pymes' own page, read on 24 December 2026:
 * founded in 2008, more than 20,000 active clients and more than 600 employees.
 */
const partnerText = {
  es: {
    badge: "En colaboración con Ayuda T Pymes, Colaborador Social de la AEAT",
    title: "¿Lo presentas tú o lo presenta un gestor? Tú eliges",
    intro: "NEVIO prepara tus cifras y el fichero oficial. Después, decides quién lo presenta.",
    selfTitle: "Lo presentas tú",
    selfBody: "Importas el fichero en la Sede de la AEAT, lo revisas y lo firmas, en unos minutos. Con el plan gratuito o el plan NEVIO.",
    partnerTitle: "Lo presenta Ayuda T Pymes",
    partnerBody: "Su gestoría revisa tus cifras y presenta por ti, con un 20 % de descuento en sus servicios recurrentes durante un año para clientes de NEVIO. También te atienden en inglés, con el asesoramiento por escrito.",
    facts: ["Colaborador Social de la AEAT", "Fundada en 2008", "Más de 20.000 clientes activos", "Más de 600 empleados"],
    factsSource: "Cifras publicadas por Ayuda T Pymes",
    cta: "Crear mi cuenta",
    videoTitle: "Tres maneras de presentar, en un minuto",
  },
  en: {
    badge: "In partnership with Ayuda T Pymes, an AEAT Colaborador Social",
    title: "File it yourself or have a gestor file it? You choose",
    intro: "NEVIO prepares your figures and the official file. Then you decide who files it.",
    selfTitle: "You file it",
    selfBody: "You import the file on the AEAT Sede, check it and sign it, in a few minutes. On the free plan or the NEVIO plan.",
    partnerTitle: "Ayuda T Pymes files it",
    partnerBody: "Their gestoría checks your figures and files for you, with 20% off their recurring services for a year for NEVIO customers. They serve you in English too, with advice given in writing.",
    facts: ["AEAT Colaborador Social", "Founded in 2008", "Over 20,000 active clients", "Over 600 employees"],
    factsSource: "Figures published by Ayuda T Pymes",
    cta: "Create my account",
    videoTitle: "Three ways to file, in one minute",
  },
} as const;
const partnerFactsUrl = "https://ayudatpymes.com/cifras-relevantes/";

// One icon per group of "everything NEVIO does", in the order of the list.
const groupIcons = [Calculator, Coins, PiggyBank, FileText, CalendarClock, ShieldCheck] as const;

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
  const articleSlugs = articles.map((article) => article.slug);
  const ui = uiLocale(locale);
  // The demo date and the countdown are today's, not the build's.
  await connection();
  const today = demoDay(todayIso(new Date(), "Europe/Madrid"));
  const founder = await readFounderPlaces();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  const videos = productVideos[locale];
  const videosJsonLd = [
    videoObject(videos.day, t.videoDayTitle, t.videosIntro, locale),
    videoObject(videos.demo, t.videoDemoTitle, t.videosIntro, locale),
    videoObject(videos.ways, partnerText[uiLocale(locale)].videoTitle, partnerText[uiLocale(locale)].intro, locale),
  ];
  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={t.tabTitle} />
      <MarketingHeader createAccount={t.createAccount} signIn={t.signIn} demo={t.demoTab} locale={locale} />

      <main id="main" lang={locale}>
        <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-white via-lavender to-brand-soft px-5 py-8 shadow-card sm:mt-8 sm:px-10 sm:py-10 lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-8 lg:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-brand-soft blur-2xl" />
          <div className="relative mx-auto hidden w-32 sm:block sm:w-56 lg:mx-0 lg:w-full lg:max-w-sm">
            {/* A soft ground shadow drawn in CSS: a filter on the image itself shows the image box on iOS Safari. */}
            <div aria-hidden="true" className="absolute inset-x-[12%] bottom-[-2%] h-[7%] rounded-full bg-brand-action/20 blur-md" />
            <Image
              src="/brand/mascot/nevio-beaver-confident.png"
              alt={t.mascotAlt}
              width={574}
              height={870}
              priority
              sizes="(min-width: 1024px) 24rem, 8rem"
              className="relative h-auto w-full"
            />
          </div>
          <div className="relative sm:mt-6 lg:mt-0">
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
              <Link href="/sign-up" className={buttonClassName("primary", "h-12 px-7 text-base bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
                {t.createAnAccount}
              </Link>
              <Link href={demoBase(ui)} className={buttonClassName("secondary", "h-12 px-7 text-base")}>
                {t.seeDemo}
              </Link>
            </div>
            <p className="mt-4 text-sm font-medium text-muted">{t.priceLine}</p>
            <a href="#gestor" className="mt-3 inline-flex items-center gap-2 rounded-pill bg-white/80 px-3 py-1.5 text-sm font-semibold text-navy shadow-sm hover:bg-white">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#15803d]" />
              {partnerText[ui].badge}
            </a>
            {founder ? (
              <p className="mt-2 inline-flex rounded-pill bg-[#16a34a]/10 px-3 py-1 text-sm font-semibold text-[#15803d]">
                {ui === "es" ? "Oferta Fundador: −50 % para siempre, 4,95 € al mes. Plazas limitadas." : "Founder offer: 50% off for good, 4.95 EUR a month. Limited places."}
              </p>
            ) : null}
          </div>
        </section>

        <section aria-labelledby="panel-heading" className="mt-12">
          <p className="inline-flex rounded-pill bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-action">{t.panelEyebrow}</p>
          <h2 id="panel-heading" className="mt-4 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {t.panelTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.panelIntro}</p>
          <div className="mt-6">
            <PanelShowcase
              openLabel={t.panelOpen}
              tabs={[
                { id: "taxes", label: t.panelTabs.taxes[0], caption: t.panelTabs.taxes[1], href: `${demoBase(ui)}/impuestos`, panel: <DemoTaxesSummary locale={ui} today={today} /> },
                { id: "reta", label: t.panelTabs.reta[0], caption: t.panelTabs.reta[1], href: `${demoBase(ui)}/seguridad-social`, panel: <DemoRetaSummary locale={ui} today={today} /> },
                { id: "retirement", label: t.panelTabs.retirement[0], caption: t.panelTabs.retirement[1], href: `${demoBase(ui)}/jubilacion`, panel: <DemoRetirementSummary locale={ui} today={today} /> },
                { id: "money", label: t.panelTabs.money[0], caption: t.panelTabs.money[1], href: `${demoBase(ui)}/movimientos`, panel: <DemoMoneySummary locale={ui} today={today} /> },
                { id: "activity", label: t.panelTabs.activity[0], caption: t.panelTabs.activity[1], href: `${demoBase(ui)}/actividad`, panel: <DemoActivitySummary locale={ui} today={today} /> },
              ]}
            />
          </div>
        </section>

        <MoneyFinders locale={ui} />

        <section id="video" aria-labelledby="video-heading" className="mt-12 scroll-mt-6">
          <p className="inline-flex rounded-pill bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-action">{t.videosEyebrow}</p>
          <h2 id="video-heading" className="mt-4 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {t.videosTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.videosIntro}</p>
          <div className="mt-6">
            <VideoTabs
              tabs={[
                { id: "day", label: t.videoDayTitle, ...videos.day },
                { id: "demo", label: t.videoDemoTitle, ...videos.demo },
              ]}
            />
          </div>
        </section>

        <section id="app" aria-labelledby="app-heading" className="mt-12 scroll-mt-6 overflow-hidden rounded-[2rem] bg-navy px-5 py-10 text-white shadow-card sm:px-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-pill bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              <Smartphone aria-hidden="true" className="h-3.5 w-3.5" />
              {appLandingText[ui].eyebrow}
            </p>
            <h2 id="app-heading" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {appLandingText[ui].title}
            </h2>
            <p className="mt-3 max-w-xl text-lg leading-8 text-white/75">{appLandingText[ui].intro}</p>
            <ul className="mt-7 space-y-5">
              {appLandingText[ui].points.map((point, index) => {
                const Icon = [Camera, Share2, CalendarClock][index] ?? Check;
                return (
                  <li key={point.title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{point.title}</span>
                      <span className="block text-sm leading-6 text-white/70">{point.text}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href="/sign-up" className={buttonClassName("primary", "mt-8 h-12 px-7 text-base bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
              {appLandingText[ui].cta}
            </Link>
            <InstallBadges locale={ui} />
          </div>
          <figure aria-label={appLandingText[ui].phoneLabel} className="mx-auto mt-10 w-full max-w-[20rem] lg:mt-0">
            <div className="rounded-[2.5rem] border-[10px] border-[#1f1b3a] bg-lavender p-3 shadow-2xl">
              <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#1f1b3a]/30" />
              {/* A picture of the app: nothing in it opens the camera or a link. */}
              <div className="pointer-events-none select-none text-ink" inert>
                <DemoQuickActions locale={ui} today={today} always />
              </div>
            </div>
          </figure>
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
            <Link href="/sign-up" className={buttonClassName("primary", "h-12 px-7 text-base bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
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

        <section aria-labelledby="everything-heading" className="mt-16">
          <h2 id="everything-heading" className="text-3xl font-bold tracking-tight text-navy">
            {t.everythingTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.everythingIntro}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {t.everything.map((group, index) => {
              const Icon = groupIcons[index] ?? Sparkles;
              return (
                <li key={group.title} className="rounded-3xl border border-line bg-surface p-6 shadow-card">
                  <span aria-hidden="true" className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand-action">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">{group.title}</h3>
                  <ul className="mt-3 space-y-2">
                    {group.items.map((item) => (
                      <li key={item.text} className="flex gap-2 text-sm leading-6 text-ink">
                        <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-brand-action" />
                        <span>
                          {item.text}
                          {item.paid ? (
                            <span className="ml-2 inline-flex rounded-pill bg-brand-soft px-2 py-0.5 align-middle text-[0.7rem] font-semibold text-brand-action">
                              {t.paidTag}
                            </span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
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
          {/* The sorting of step 2, as a silent loop beside the steps. */}
          <video
            src={videos.spotlight.src}
            poster={videos.spotlight.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={t.spotlightLabel}
            className="mx-auto mt-6 aspect-video w-full max-w-4xl rounded-3xl border border-line bg-navy shadow-card"
          />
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

        <section id="gestor" aria-labelledby="gestor-heading" className="mt-16 scroll-mt-6">
          <h2 id="gestor-heading" className="text-3xl font-bold tracking-tight text-navy">
            {partnerText[ui].title}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{partnerText[ui].intro}</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-action">
                <FileText aria-hidden="true" strokeWidth={2.25} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">{partnerText[ui].selfTitle}</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{partnerText[ui].selfBody}</p>
            </div>
            <div className="rounded-3xl border border-[#16a34a]/30 bg-[#16a34a]/5 p-6 shadow-card">
              <div className="flex items-center justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16a34a]/10 text-[#15803d]">
                  <UserCheck aria-hidden="true" strokeWidth={2.25} className="h-5 w-5" />
                </span>
                <span className="flex min-w-0 flex-1 justify-end">
                  <Image src={gestorPartner.logo.src} alt="Ayuda T Pymes" width={gestorPartner.logo.width} height={gestorPartner.logo.height} unoptimized className="h-auto max-h-6 w-auto max-w-full" />
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold tracking-tight text-navy">{partnerText[ui].partnerTitle}</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{partnerText[ui].partnerBody}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {partnerText[ui].facts.map((fact) => (
                  <li key={fact} className="inline-flex items-center gap-1.5 rounded-pill bg-white px-3 py-1 text-xs font-semibold text-navy">
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#15803d]" />
                    {fact}
                  </li>
                ))}
              </ul>
              <a href={partnerFactsUrl} target="_blank" rel="noopener" className="mt-3 inline-block text-xs text-muted underline underline-offset-2">
                {partnerText[ui].factsSource}
              </a>
            </div>
          </div>
          <figure className="mx-auto mt-8 max-w-3xl">
            <figcaption className="text-sm font-semibold text-navy">
              {partnerText[ui].videoTitle} <span className="font-normal text-muted">· {videos.ways.duration}</span>
            </figcaption>
            <div className="mt-3 overflow-hidden rounded-3xl border border-line bg-navy shadow-card">
              <video src={videos.ways.src} poster={videos.ways.poster} controls preload="none" playsInline aria-label={partnerText[ui].videoTitle} className="aspect-video w-full" />
            </div>
          </figure>
          <Link href="/sign-up" className={buttonClassName("primary", "mt-6 h-12 px-7 text-base bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
            {partnerText[ui].cta}
          </Link>
        </section>

        <section aria-labelledby="compare-heading" className="mt-16">
          <h2 id="compare-heading" className="text-3xl font-bold tracking-tight text-navy">
            {t.compareTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{t.compareIntro}</p>
          <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-surface shadow-card">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="p-4 font-semibold text-muted">
                    <span className="sr-only">{t.compareHead[0]}</span>
                  </th>
                  <th scope="col" className="bg-brand-soft/60 p-4 text-base font-bold text-navy">{t.compareHead[1]}</th>
                  <th scope="col" className="p-4 text-base font-bold text-navy">{t.compareHead[2]}</th>
                </tr>
              </thead>
              <tbody>
                {t.compareRows.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0">
                    <th scope="row" className="p-4 font-semibold text-navy">{row.label}</th>
                    <td className="bg-brand-soft/60 p-4 text-ink">{row.nevio}</td>
                    <td className="p-4 text-muted">{row.other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted">{t.compareNote}</p>
        </section>

        <section className="mt-16 grid gap-5 md:grid-cols-2">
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

        <div className="mt-16">
          <NewsHighlights locale={ui} />
        </div>

        <section aria-labelledby="faq-heading" className="mt-16">
          <h2 id="faq-heading" className="text-3xl font-bold tracking-tight text-navy">
            {t.faqTitle}
          </h2>
          <div className="mt-8 divide-y divide-line rounded-3xl border border-line bg-surface shadow-card">
            {t.faq.map((item) => (
              <details key={item.q} className="group p-5 sm:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-navy">
                  {item.q}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-action transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">{item.a}</p>
                {item.href && item.link && guidePathExists(item.href, articleSlugs) ? (
                  <Link href={item.href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-action underline decoration-line underline-offset-4">
                    {item.link}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                ) : null}
              </details>
            ))}
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videosJsonLd) }} />
        </section>
      </main>

      <MarketingFooter locale={locale} />
    </div>
  );
}
