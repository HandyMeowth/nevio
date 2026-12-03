import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { estimateModelo130PublicAction } from "@/features/calculators/actions";
import { Modelo130Form } from "@/features/taxes/components/Modelo130Form";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Modelo 130 del cuarto trimestre de 2026",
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
    <ToolPage locale={locale} tool="m130">
      <Modelo130Form suggestion={null} locale={locale} estimateAction={estimateModelo130PublicAction} afterEstimate={<ToolCta locale={locale} />} />
    </ToolPage>
  );
}
