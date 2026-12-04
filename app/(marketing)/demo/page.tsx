import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/layout/PageLoading";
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
    <Suspense fallback={<PageLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  const today = demoDay(todayIso(new Date(), "Europe/Madrid"));
  return (
    <DemoShell current="overview" locale={locale}>
      <DemoOverview locale={locale} today={today} />
    </DemoShell>
  );
}
