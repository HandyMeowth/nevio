import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ToolPage } from "@/components/marketing/ToolPage";
import { buttonClassName } from "@/components/ui/button";
import { calculatorsText } from "@/lib/i18n/calculators";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "Calculadoras para autónomos",
  description: "Calculadoras gratuitas: Renta 2026 para asalariados, cuota de autónomos, Modelo 130, Modelo 303, cuánto apartar y tu tarifa por hora. Sin cuenta.",
  alternates: { canonical: "/calculadoras" },
  robots: { index: true, follow: true },
};

const tools = [
  { key: "renta", href: "/calculadoras/renta" },
  { key: "reta", href: "/calculadoras/cuota-autonomos" },
  { key: "m130", href: "/calculadoras/modelo-130" },
  { key: "m303", href: "/calculadoras/modelo-303" },
  { key: "setAside", href: "/calculadoras/cuanto-apartar" },
  { key: "fairRate", href: "/calculadoras/tarifa-autonomo" },
] as const;

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  const t = calculatorsText[locale];
  return (
    <ToolPage locale={locale} tool={null}>
      <ul className="space-y-4">
        {tools.map((tool) => (
          <li key={tool.key} className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight text-navy">{t.tools[tool.key].title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{t.tools[tool.key].summary}</p>
            </div>
            <Link href={tool.href} className={buttonClassName("primary")}>
              {t.open}
            </Link>
          </li>
        ))}
      </ul>
      <section className="rounded-card border border-line bg-brand-soft/50 p-5">
        <a href="/calendario-fiscal.ics" className="font-semibold text-brand-action underline decoration-line underline-offset-4">
          {t.calendarFile}
        </a>
        <p className="mt-2 text-sm leading-6 text-ink">{t.calendarFileHint}</p>
      </section>
    </ToolPage>
  );
}
