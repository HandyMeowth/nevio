import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { LegalLinks } from "@/components/legal/LegalPage";
import { buttonClassName } from "@/components/ui/button";
import { calculatorsText } from "@/lib/i18n/calculators";
import type { UiLocale } from "@/lib/i18n/locale";

/** The call to open an account, shown under a result. */
export function ToolCta({ locale }: { locale: UiLocale }) {
  const t = calculatorsText[locale];
  return (
    <section className="rounded-card border border-line bg-brand-soft/50 p-5">
      <h2 className="text-lg font-bold text-navy">{t.ctaTitle}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">{t.ctaBody}</p>
      <Link href="/sign-up" className={buttonClassName("primary", "mt-4")}>
        {t.ctaButton}
      </Link>
    </section>
  );
}

/** A public page for one calculator: title, the tool, what the figure does not cover. */
export function ToolPage({ locale, tool, children }: { locale: UiLocale; tool: "reta" | "m130" | "m303" | "setAside" | null; children: ReactNode }) {
  const t = calculatorsText[locale];
  const text = tool ? t.tools[tool] : null;
  const title = text?.title ?? t.indexTitle;
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-8">
        <header>
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{text?.intro ?? t.indexIntro}</p>
        </header>
        {children}
        {text ? (
          <section>
            <h2 className="text-lg font-semibold text-navy">{t.notesTitle}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
              {text.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <footer lang={locale} className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-navy underline decoration-line underline-offset-4">
          {t.home}
        </Link>
        {tool ? (
          <Link href="/calculadoras" className="font-semibold text-navy underline decoration-line underline-offset-4">
            {t.all}
          </Link>
        ) : null}
        <LegalLinks locale={locale} />
      </footer>
    </div>
  );
}
