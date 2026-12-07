import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { buttonClassName } from "@/components/ui/button";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { monthlyPriceMinor, planCurrency } from "@/features/billing/plan";
import { formatMoney } from "@/lib/i18n/format";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "NEVIO o TaxDown para autónomos",
  description: "NEVIO y TaxDown, uno al lado del otro para autónomos: precio, quién presenta los modelos, asesor y lo que ves de cada cálculo. Datos de sus webs públicas, con fecha.",
  alternates: { canonical: "/nevio-o-taxdown" },
  robots: { index: true, follow: true },
};

const checkedOn = "7 de diciembre de 2026";

const taxdownSources = [
  { label: "TaxDown, gestoría online para autónomos", url: "https://taxdown.es/pl/asesoria-autonomos" },
  { label: "TaxDown, condiciones del plan de autónomos", url: "https://taxdown.es/influ/somos-biz-autonomos" },
];

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const locale = await requestLocale();
  const es = locale === "es";
  const nevioPrice = formatMoney(monthlyPriceMinor, planCurrency, locale);
  const rows: [string, string, string][] = es
    ? [
        ["Precio", `Gratis para empezar; plan NEVIO ${nevioPrice} al mes sin IVA, sin permanencia`, "Desde 14,95 € al mes los 3 primeros meses con código promocional, luego el precio del plan; permanencia mínima de 3 meses, más IVA"],
        ["Quién presenta los modelos", "Tú, con el fichero oficial que prepara NEVIO", "Un asesor de TaxDown, como Colaborador Social de la AEAT"],
        ["Asesor humano", "No: NEVIO explica, no asesora", "Sí, asesoría fiscal y contable"],
        ["Cada cifra con su regla oficial", "Sí, casilla por casilla y con el historial de cada regla", "No lo indican en su web"],
        ["Ahorros, jubilación y deducciones de tu comunidad", "Pantallas propias, con tus cifras", "Las revisa tu asesor"],
        ["Facturas y gastos", "Facturas con PDF, lectura de tickets y movimientos del banco por fichero", "Portal de facturación y lector de gastos"],
        ["Para quién encaja mejor", "Si quieres entender y controlar tus cifras, y presentar tú", "Si quieres delegarlo todo en una persona"],
      ]
    : [
        ["Price", `Free to start; NEVIO plan ${nevioPrice} a month before VAT, no minimum term`, "From 14.95 EUR a month for the first 3 months with a promo code, then the plan price; 3-month minimum term, plus VAT"],
        ["Who files the returns", "You, with the official file NEVIO prepares", "A TaxDown adviser, as an AEAT Colaborador Social"],
        ["Human adviser", "No: NEVIO explains, it does not advise", "Yes, tax and accounting advice"],
        ["Every figure with its official rule", "Yes, box by box, with each rule's history", "Not stated on their site"],
        ["Savings, retirement and regional credits", "Screens of their own, with your figures", "Reviewed by your adviser"],
        ["Invoices and expenses", "Invoices with PDF, receipt reading, bank movements by file", "Invoicing portal and expense reader"],
        ["Best fit", "If you want to understand and control your figures, and file yourself", "If you want to hand everything to a person"],
      ];
  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${es ? "NEVIO o TaxDown" : "NEVIO or TaxDown"} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header className="max-w-2xl">
          <p className="text-sm font-medium text-muted">{es ? "Comparativa" : "Comparison"}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{es ? "NEVIO o TaxDown para autónomos" : "NEVIO or TaxDown for autónomos"}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            {es
              ? "Dos formas de llevar tus impuestos. TaxDown es una gestoría online: un asesor prepara y presenta por ti. NEVIO es una herramienta: calcula, explica cada cifra y te deja el fichero listo para presentar tú."
              : "Two ways to handle your taxes. TaxDown is an online tax firm: an adviser prepares and files for you. NEVIO is a tool: it calculates, explains every figure and leaves the file ready for you to file."}
          </p>
        </header>
        <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-card">
          <table className="w-full text-sm">
            <thead className="bg-brand-soft/50 text-left text-navy">
              <tr>
                <th className="p-4" />
                <th className="p-4 font-semibold">NEVIO</th>
                <th className="p-4 font-semibold">TaxDown</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(([label, nevio, taxdown]) => (
                <tr key={label}>
                  <th className="p-4 text-left font-semibold text-navy">{label}</th>
                  <td className="p-4 text-ink">{nevio}</td>
                  <td className="p-4 text-ink">{taxdown}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-5 text-muted">
          {es
            ? `Datos de TaxDown tomados de sus páginas públicas el ${checkedOn}. Sus precios y condiciones pueden cambiar: compruébalos en su web antes de decidir. TaxDown es una marca de su titular, sin relación con NEVIO.`
            : `TaxDown details taken from its public pages on 7 December 2026. Its prices and terms may change: check its site before deciding. TaxDown is a trademark of its owner, unrelated to NEVIO.`}{" "}
          {taxdownSources.map((source, index) => (
            <span key={source.url}>
              {index > 0 ? " · " : ""}
              <a href={source.url} target="_blank" rel="noreferrer nofollow" className="underline decoration-line underline-offset-2">
                {source.label}
              </a>
            </span>
          ))}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/demo" className={buttonClassName("primary")}>{es ? "Ver la demo de NEVIO" : "See NEVIO's demo"}</Link>
          <Link href="/sign-up" className={buttonClassName("secondary")}>{es ? "Crear una cuenta gratis" : "Create a free account"}</Link>
        </div>
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
