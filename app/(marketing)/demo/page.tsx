import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppFrame } from "@/components/layout/AppFrame";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { PageLoading } from "@/components/layout/PageLoading";
import { buttonClassName } from "@/components/ui/button";
import { summarizeYear } from "@/features/activity/monthly";
import { YearGlance } from "@/features/dashboard/components/YearGlance";
import { demoDay, demoMovements } from "@/features/demo/sample";
import { todayIso, upcomingDeadlines } from "@/features/taxes/calendar";
import { SetAsideCard } from "@/features/taxes/components/SetAsideCard";
import { estimateSetAside, setAsidePeriods } from "@/features/taxes/set-aside";
import type { UiLocale } from "@/lib/i18n/locale";
import { overviewText } from "@/lib/i18n/overview";
import { requestLocale } from "@/lib/i18n/request";
import { shellText } from "@/lib/i18n/shell";

export const metadata: Metadata = {
  title: "Demo de NEVIO: el panel de un autónomo, con datos de ejemplo",
  description: "Mira el panel de NEVIO con los datos de una autónoma ficticia: ingresos del año, cuánto apartar para el IVA y el IRPF, y los próximos plazos. Sin cuenta.",
  alternates: { canonical: "/demo" },
  robots: { index: true, follow: true },
};

/** The invented person whose figures the demo shows. */
const person = "Ana";

const text: Record<UiLocale, { notice: string; back: string; ctaTitle: string; ctaBody: string; cta: string }> = {
  en: {
    notice: "Sample data. This person does not exist, and nothing here is clickable.",
    back: "Back to the NEVIO home",
    ctaTitle: "See it with your own figures",
    ctaBody: "Create a free account, import a file from your bank and NEVIO does the same with your movements.",
    cta: "Create a free account",
  },
  es: {
    notice: "Datos de ejemplo. Esta persona no existe y aquí no se puede pulsar nada.",
    back: "Volver al inicio de NEVIO",
    ctaTitle: "Míralo con tus propias cifras",
    ctaBody: "Crea una cuenta gratis, importa un fichero de tu banco y NEVIO hace lo mismo con tus movimientos.",
    cta: "Crear una cuenta gratis",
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
  const shell = shellText[locale];
  const overview = overviewText[locale];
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
    <>
      <DocumentLocale locale={locale} title={`${t.ctaTitle} · NEVIO`} />
      <AppFrame
        current="overview"
        lang={locale}
        labels={shell.modules}
        laterLabel={shell.later}
        banner={shell.banner}
        interactive={false}
        topBanner={
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-navy px-5 py-3 text-sm text-white sm:px-8">
            <p>{t.notice}</p>
            <Link href="/" className="font-semibold text-white underline decoration-white/40 underline-offset-4">
              {t.back}
            </Link>
          </div>
        }
      >
        <div className="min-w-0 space-y-8">
          <header className="max-w-2xl">
            <p className="text-sm font-medium text-muted">{overview.eyebrow}</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">{overview.hello(person)}</h1>
            <p className="mt-3 text-lg leading-8 text-muted">
              {overview.country("ES")} · {overview.taxJurisdiction} {overview.country("ES")} · {overview.situation({ salaried: false, selfEmployed: true })}
            </p>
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
        </div>
      </AppFrame>
    </>
  );
}
