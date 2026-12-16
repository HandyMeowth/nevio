import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ToolCta, ToolPage } from "@/components/marketing/ToolPage";
import { Modelo303Calculator } from "@/features/calculators/components/Modelo303Calculator";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { todayIso } from "@/features/taxes/calendar";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Modelo 303 de 2026: calcula tu IVA trimestral",
  description: "Calcula el Modelo 303 de un trimestre de 2026, casilla por casilla, a partir de lo que has facturado y gastado. Gratis y sin cuenta.",
  alternates: { canonical: "/calculadoras/modelo-303" },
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
  // The quarter shown is today's, not the build's.
  await connection();
  return (
    <ToolPage locale={locale} tool="m303" after={<NewsletterForm locale={locale} />}>
      <Modelo303Calculator locale={locale} today={todayIso(new Date(), "Europe/Madrid")} />
      <ToolCta locale={locale} />
    </ToolPage>
  );
}
