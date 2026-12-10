import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import type { UiLocale } from "@/lib/i18n/locale";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

/** The frame of a guide page. */
export function GuideShell({ locale, title, children, wide = false }: { locale: UiLocale; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-3xl"} px-5 pb-16 pt-6 sm:px-8`}>
      <DocumentLocale locale={locale} title={title.length > 60 ? title : `${title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        {children}
      </main>
      <MarketingFooter locale={locale} />
    </div>
  );
}
