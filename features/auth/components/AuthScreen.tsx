import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LegalLinks } from "@/components/legal/LegalPage";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { uiLocale } from "@/lib/i18n/locale";

export function AuthScreen({
  title,
  lede,
  children,
  footer,
  locale = "en",
}: {
  title: string;
  lede: string;
  children: ReactNode;
  footer: ReactNode;
  locale?: string;
}) {
  return (
    <main id="main" lang={locale} className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-5 py-16">
      <DocumentLocale locale={locale} title={locale === "es" ? `${title} · NEVIO` : undefined} />
      <Wordmark />
      <h1 className="mt-10 text-4xl font-extrabold tracking-tight text-navy">{title}</h1>
      <p className="mt-4 text-lg leading-8 text-muted">{lede}</p>
      <div className="mt-8">{children}</div>
      <div className="mt-6 text-sm leading-6 text-muted">{footer}</div>
      <div className="mt-4 text-sm leading-6 text-muted">
        <LegalLinks locale={uiLocale(locale)} />
      </div>
    </main>
  );
}
