import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import type { UiLocale } from "@/lib/i18n/locale";
import { AppLoading } from "@/components/layout/AppLoading";
import { DemoShell } from "@/features/demo/components/DemoShell";
import { DemoOverview } from "@/features/demo/components/DemoSections";
import { demoDay } from "@/features/demo/sample";
import { todayIso } from "@/features/taxes/calendar";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Demo de NEVIO: el panel de un autónomo, con datos de ejemplo",
  description: "Mira el panel de NEVIO con los datos de una autónoma ficticia: ingresos del año, cuánto apartar para el IVA y el IRPF, y los próximos plazos. Sin cuenta.",
  alternates: { canonical: "/demo" },
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <Suspense fallback={<AppLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  return (
    <DemoShell current="overview" locale={locale}>
      <OverviewBody locale={locale} />
    </DemoShell>
  );
}

/** Ana's overview, cached for an hour per language, as the other demo screens. */
async function OverviewBody({ locale }: { locale: UiLocale }) {
  "use cache";
  cacheLife("hours");
  return <DemoOverview locale={locale} today={demoDay(todayIso(new Date(), "Europe/Madrid"))} />;
}
