import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { FairRateCalculator } from "@/features/calculators/components/FairRateCalculator";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { todayIso } from "@/features/taxes/calendar";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Calculadora de tarifa por hora para autónomos",
  description: "Cuánto cobrar por hora como autónomo para que te quede lo que quieres al mes, con la cuota y el IRPF de 2026 dentro. Gratis y sin cuenta.",
  alternates: { canonical: "/calculadoras/tarifa-autonomo" },
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  await connection();
  return (
    <ToolPage locale={locale} tool="fairRate" after={<NewsletterForm locale={locale} />}>
      <FairRateCalculator locale={locale} today={todayIso(new Date(), "Europe/Madrid")} />
      <ToolCta locale={locale} />
    </ToolPage>
  );
}
