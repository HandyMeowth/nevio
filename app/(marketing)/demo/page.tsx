import type { Metadata } from "next";
import { Suspense } from "react";
import { AppLoading } from "@/components/layout/AppLoading";
import { DemoOverviewScreen } from "@/features/demo/screens/DemoScreen";

export const metadata: Metadata = {
  title: "Demo de NEVIO: el panel de un autónomo, con datos de ejemplo",
  description: "Mira el panel de NEVIO con los datos de una autónoma ficticia: ingresos del año, cuánto apartar para el IVA y el IRPF, y los próximos plazos. Sin cuenta.",
  alternates: { canonical: "/demo", languages: { es: "/demo", en: "/demo/en" } },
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
  return <DemoOverviewScreen locale="es" />;
}
