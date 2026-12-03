import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { estimateRetaPublicAction } from "@/features/calculators/actions";
import { RetaForm } from "@/features/social-security/components/RetaForm";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Cuota de autónomos 2026",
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
    <ToolPage locale={locale} tool="reta">
      <RetaForm locale={locale} estimateAction={estimateRetaPublicAction} afterEstimate={<ToolCta locale={locale} />} />
    </ToolPage>
  );
}
