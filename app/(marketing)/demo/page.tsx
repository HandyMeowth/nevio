import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { PageLoading } from "@/components/layout/PageLoading";
import { LegalLinks } from "@/components/legal/LegalPage";
import { buttonClassName } from "@/components/ui/button";
import { summarizeYear } from "@/features/activity/monthly";
import { YearGlance } from "@/features/dashboard/components/YearGlance";
import { demoDay, demoMovements } from "@/features/demo/sample";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { SetAsideCard } from "@/features/taxes/components/SetAsideCard";
import { estimateSetAside, setAsidePeriods } from "@/features/taxes/set-aside";
import { landingText } from "@/lib/i18n/landing";
import type { UiLocale } from "@/lib/i18n/locale";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Demo de NEVIO: el panel de un autónomo, con datos de ejemplo",
  description: "Mira el panel de NEVIO con los datos de una autónoma ficticia: ingresos del año, cuánto apartar para el IVA y el IRPF, y los próximos plazos. Sin cuenta.",
  alternates: { canonical: "/demo" },
  robots: { index: true, follow: true },
};

const text: Record<UiLocale, { eyebrow: string; title: string; intro: string; notice: string; ctaTitle: string; ctaBody: string; cta: string; home: string }> = {
  en: {
    eyebrow: "Demo",
    title: "The NEVIO dashboard, with sample data",
    intro: "This is what a self-employed designer would see after importing her bank movements for 2026. The figures are calculated by the same rules as the app.",
    notice: "Sample data. This person does not exist. The links inside the dashboard ask you to create an account.",
    ctaTitle: "See it with your own figures",
    ctaBody: "Create a free account, import a file from your bank and NEVIO does the same with your movements.",
    cta: "Create a free account",
    home: "NEVIO home",
  },
  es: {
    eyebrow: "Demo",
    title: "El panel de NEVIO, con datos de ejemplo",
    intro: "Esto es lo que vería una diseñadora autónoma después de importar sus movimientos bancarios de 2026. Las cifras se calculan con las mismas reglas que la aplicación.",
    notice: "Datos de ejemplo. Esta persona no existe. Los enlaces del panel te piden crear una cuenta.",
    ctaTitle: "Míralo con tus propias cifras",
    ctaBody: "Crea una cuenta gratis, importa un fichero de tu banco y NEVIO hace lo mismo con tus movimientos.",
    cta: "Crear una cuenta gratis",
    home: "Inicio de NEVIO",
  },
};

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  const t = text[locale];
  const header = landingText[locale];
  const today = demoDay(todayIso(new Date(), "Europe/Madrid"));
  const rows = demoMovements(today);
  const business = rows.filter((row) => row.activityScope === "business");
  const periods = setAsidePeriods(today);
  const setAside = periods
    ? estimateSetAside({
        today,
        quarterRows: business.filter((row) => row.bookingDate >= periods.quarterPeriod.from && row.bookingDate <= periods.quarterPeriod.to),
        yearRows: business,
      })
    : null;
  const activity = summarizeYear(rows, 2026)?.find((item) => item.currency === "EUR") ?? null;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${t.title} · NEVIO`} />
      <MarketingHeader createAccount={header.createAccount} signIn={header.signIn} demo={header.demoTab} current="demo" locale={locale} />
      <main id="main" lang={locale} className="mt-10 space-y-8">
        <header className="max-w-3xl">
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
          <p className="mt-4 inline-block rounded-control border border-line bg-brand-soft/60 px-3 py-2 text-sm font-semibold text-navy">{t.notice}</p>
        </header>
        <YearGlance locale={locale} year={2026} today={today} activity={activity} deadlines={upcomingDeadlines(today)} />
        <SetAsideCard estimate={setAside} message={null} locale={locale} />
        <section className="rounded-card border border-line bg-brand-soft/50 p-6">
          <h2 className="text-2xl font-bold tracking-tight text-navy">{t.ctaTitle}</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink">{t.ctaBody}</p>
          <Link href="/sign-up" className={buttonClassName("primary", "mt-4")}>
            {t.cta}
          </Link>
        </section>
      </main>
      <footer lang={locale} className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {t.home}
        </Link>
        <LegalLinks locale={locale} />
      </footer>
    </div>
  );
}
