import type { Metadata } from "next";
import { Suspense } from "react";
import { ComparisonPage } from "@/features/marketing/ComparisonPage";
import { comparisonBySlug } from "@/features/marketing/comparisons";
import { requestLocale } from "@/lib/i18n/request";

const comparison = comparisonBySlug("taxdown")!;

export const metadata: Metadata = {
  title: "NEVIO o TaxDown para autónomos",
  description: comparison.metaDescription,
  alternates: { canonical: "/nevio-o-taxdown" },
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
  return <ComparisonPage comparison={comparison} locale={await requestLocale()} />;
}
