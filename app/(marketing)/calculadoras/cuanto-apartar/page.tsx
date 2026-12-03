import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { SetAsideCalculator } from "@/features/calculators/components/SetAsideCalculator";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Cuánto apartar este trimestre",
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
    <ToolPage locale={locale} tool="setAside">
      <SetAsideCalculator locale={locale} />
      <ToolCta locale={locale} />
    </ToolPage>
  );
}
