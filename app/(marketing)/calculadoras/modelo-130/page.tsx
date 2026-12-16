import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { estimateModelo130PublicAction } from "@/features/calculators/actions";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Modelo 130 del cuarto trimestre de 2026",
  description: "Calcula el Modelo 130 del cuarto trimestre de 2026, casilla por casilla, a partir de tus ingresos y gastos. Gratis y sin cuenta.",
  alternates: { canonical: "/calculadoras/modelo-130" },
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
  return (
    <ToolPage locale={locale} tool="m130" after={<NewsletterForm locale={locale} />}>
      <Modelo130Form suggestion={null} locale={locale} estimateAction={estimateModelo130PublicAction} afterEstimate={<ToolCta locale={locale} />} />
    </ToolPage>
  );
}
