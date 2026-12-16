import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { estimateRetaPublicAction } from "@/features/calculators/actions";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { MultiActivityNote } from "@/features/social-security/components/MultiActivityNote";
import { ReducedContributionNote } from "@/features/social-security/components/ReducedContributionNote";
import { RetaForm } from "@/features/social-security/components/RetaForm";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Cuota de autónomos 2026",
  description: "Calcula tu cuota de autónomos de 2026: tu tramo y la cuota mensual mínima y máxima según tu rendimiento neto, con las tablas oficiales. Gratis y sin cuenta.",
  alternates: { canonical: "/calculadoras/cuota-autonomos" },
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
    <ToolPage locale={locale} tool="reta" after={<NewsletterForm locale={locale} />}>
      <RetaForm locale={locale} estimateAction={estimateRetaPublicAction} afterEstimate={<ToolCta locale={locale} />} />
      <ReducedContributionNote locale={locale} onDate="2026-12-31" />
      <MultiActivityNote locale={locale} onDate="2026-12-31" />
    </ToolPage>
  );
}
