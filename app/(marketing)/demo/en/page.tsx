import type { Metadata } from "next";
import { Suspense } from "react";
import { AppLoading } from "@/components/layout/AppLoading";
import { DemoOverviewScreen } from "@/features/demo/screens/DemoScreen";

export const metadata: Metadata = {
  title: "NEVIO demo: a self-employed panel with sample figures",
  description: "See the NEVIO panel with the figures of a fictional self-employed designer in Spain: the year's income, what to set aside for VAT and income tax, and the next deadlines. No account.",
  alternates: { canonical: "/demo/en", languages: { es: "/demo", en: "/demo/en" } },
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
  return <DemoOverviewScreen locale="en" />;
}
