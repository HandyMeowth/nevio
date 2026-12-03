import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LegalLinks } from "@/components/legal/LegalPage";
import type { UiLocale } from "@/lib/i18n/locale";

/** The frame of a guide page. Guides are written in Spanish, whatever the language of the reader's browser. */
export function GuideShell({ locale, title, children }: { locale: UiLocale; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale="es" title={`${title} · NEVIO`} />
      <Wordmark />
      <main id="main" lang="es" className="mt-12 space-y-8">
        {children}
      </main>
      <footer lang="es" className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-navy underline decoration-line underline-offset-4">
          Inicio de NEVIO
        </Link>
        <Link href="/guias" className="font-semibold text-navy underline decoration-line underline-offset-4">
          Todas las guías
        </Link>
        <Link href="/calculadoras" className="font-semibold text-navy underline decoration-line underline-offset-4">
          Calculadoras
        </Link>
        <LegalLinks locale={locale} />
      </footer>
    </div>
  );
}
