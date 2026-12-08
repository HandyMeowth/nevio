import type { Metadata } from "next";
import { Suspense } from "react";
import { AppLoading } from "@/components/layout/AppLoading";
import { DemoOverviewScreen } from "@/features/demo/screens/DemoScreen";

export const metadata: Metadata = {
  title: "NEVIO demo: a self-employed panel with sample figures",
  description: "The NEVIO panel with the figures of a sample self-employed designer in Spain: the year's income, what to set aside for taxes and the next deadlines.",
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
