import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { buttonClassName } from "@/components/ui/button";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { verifactuSources } from "@/features/invoices/records";
import { requestLocale } from "@/lib/i18n/request";

export const metadata: Metadata = {
  title: "NEVIO y Veri*Factu",
  description: "Cuándo es obligatorio Veri*Factu para autónomos tras el Real Decreto-ley 43/2026, y qué hace ya NEVIO con tus facturas: registros encadenados por su huella, también al anular.",
  alternates: { canonical: "/verifactu" },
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
  const es = locale === "es";
  const sections: { heading: string; body: string }[] = es
    ? [
        { heading: "Cuándo es obligatorio", body: "El Real Decreto-ley 43/2026, publicado en el BOE el 25 de noviembre de 2026, retrasa la adaptación de los programas de facturación al 6 de octubre de 2028, para sociedades y autónomos. Cambia la fecha, no las reglas." },
        { heading: "Qué hace ya NEVIO", body: "Cada factura que emites en NEVIO genera un registro de facturación de alta con su huella SHA-256, encadenada a la del registro anterior, con los campos y el orden que fija la especificación de la AEAT. Lo escribe la base de datos en el momento de emitir, así que ninguna pantalla puede saltárselo. Si borras la última factura, se añade un registro de anulación encadenado: nada desaparece. NEVIO comprueba la cadena entera cada vez que abres Facturas." },
        { heading: "Qué falta", body: "Enviar cada registro a la AEAT y poner en la factura el código QR con la leyenda VERI*FACTU. NEVIO lo añadirá antes del 6 de octubre de 2028. Hasta entonces no imprime ningún QR, para no prometer una verificación que aún no existe." },
        { heading: "Qué tienes que hacer tú", body: "Nada por ahora. Emite tus facturas en NEVIO como siempre: la cadena se va construyendo sola." },
      ]
    : [
        { heading: "When it becomes mandatory", body: "Real Decreto-ley 43/2026, published in the BOE on 25 November 2026, moves the deadline for invoicing software to 6 October 2028, for companies and autónomos alike. The date changes, not the rules." },
        { heading: "What NEVIO already does", body: "Each invoice you issue in NEVIO gets an invoicing record with its SHA-256 hash, chained to the previous record's hash, with the fields and order of the AEAT specification. The database writes it when the invoice is issued, so no screen can skip it. Deleting the last invoice adds a chained cancellation record: nothing disappears. NEVIO checks the whole chain each time you open Invoices." },
        { heading: "What is missing", body: "Sending each record to the AEAT and printing the QR code with the VERI*FACTU legend on the invoice. NEVIO will add both before 6 October 2028. Until then it prints no QR, so as not to promise a check that does not exist yet." },
        { heading: "What you need to do", body: "Nothing for now. Issue your invoices in NEVIO as usual: the chain builds itself." },
      ];
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${es ? "NEVIO y Veri*Factu" : "NEVIO and Veri*Factu"} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header>
          <p className="text-sm font-medium text-muted">Veri*Factu</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{es ? "NEVIO y Veri*Factu" : "NEVIO and Veri*Factu"}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            {es ? "La ley antifraude pide que los programas de facturación encadenen sus registros. NEVIO ya lo hace." : "The anti-fraud law asks invoicing software to chain its records. NEVIO already does."}
          </p>
        </header>
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold tracking-tight text-navy">{section.heading}</h2>
            <p className="mt-2 text-base leading-7 text-ink">{section.body}</p>
          </section>
        ))}
        <section>
          <h2 className="text-sm font-semibold text-navy">{es ? "Fuentes" : "Sources"}</h2>
          <ul className="mt-2 space-y-1 text-sm leading-6">
            {verifactuSources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
                  {source.title}
                </a>{" "}
                <span className="text-muted">· {source.publisher}</span>
              </li>
            ))}
          </ul>
        </section>
        <div className="flex flex-wrap gap-3">
          <Link href="/demo/facturas" className={buttonClassName("primary", "bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>{es ? "Ver las facturas en la demo" : "See invoices in the demo"}</Link>
        </div>
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
