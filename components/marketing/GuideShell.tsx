import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { LegalLinks } from "@/components/legal/LegalPage";
import { guidesText } from "@/lib/i18n/guides";
import type { UiLocale } from "@/lib/i18n/locale";

/** The frame of a guide page. */
export function GuideShell({ locale, title, children }: { locale: UiLocale; title: string; children: ReactNode }) {
  const t = guidesText[locale];
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        {children}
      </main>
      <footer lang={locale} className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {t.home}
        </Link>
        <Link href="/guias" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {t.all}
        </Link>
        <Link href="/calculadoras" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {t.calculators}
        </Link>
        <LegalLinks locale={locale} />
      </footer>
    </div>
  );
}
