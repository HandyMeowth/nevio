import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { SetAsideCalculator } from "@/features/calculators/components/SetAsideCalculator";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Cuánto apartar este trimestre",
  description: "Calcula cuánto IVA e IRPF conviene apartar de lo que facturas este trimestre como autónomo. Gratis y sin cuenta.",
  alternates: { canonical: "/calculadoras/cuanto-apartar" },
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
    <ToolPage locale={locale} tool="setAside" after={<NewsletterForm locale={locale} />}>
      <SetAsideCalculator locale={locale} />
      <ToolCta locale={locale} />
    </ToolPage>
  );
}
