import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolPage } from "@/components/marketing/ToolPage";
import { RentaCalculator } from "@/features/calculators/components/RentaCalculator";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Calculadora Renta 2026 asalariados: ¿te devuelven?",
  description: "Calcula gratis tu declaración de la Renta 2026 a partir de tu nómina: cuánto te devuelve Hacienda y si estás obligado a declarar. Sin cuenta.",
  alternates: { canonical: "/calculadoras/renta" },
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
    <ToolPage locale={locale} tool="renta" after={<NewsletterForm locale={locale} />}>
      <RentaCalculator locale={locale} />
    </ToolPage>
  );
}
