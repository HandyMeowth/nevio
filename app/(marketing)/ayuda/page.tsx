import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LegalLinks } from "@/components/legal/LegalPage";
import { helpText } from "@/lib/i18n/help";
import { requestLocale } from "@/lib/i18n/request";
import { legalOwner } from "@/lib/legal/owner";

export const metadata: Metadata = {
  title: "Ayuda y contacto",
  description: "Preguntas frecuentes sobre NEVIO: qué hace, qué no hace, qué es gratis, cómo cancelar y cómo contactar.",
  alternates: { canonical: "/ayuda" },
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
  const t = helpText[locale];
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${t.title} · NEVIO`} />
      <div className="flex items-center justify-between gap-3">
        <Wordmark />
        <LanguageSwitch locale={locale} />
      </div>
      <main id="main" lang={locale} className="mt-12 space-y-10">
        <header>
          <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.intro}</p>
        </header>
        <dl className="space-y-6">
          {t.questions.map((item) => (
            <div key={item.q}>
              <dt className="text-lg font-bold text-navy">{item.q}</dt>
              <dd className="mt-2 text-base leading-7 text-ink">{item.a}</dd>
            </div>
          ))}
        </dl>
        <section className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-lg font-bold text-navy">{t.contactTitle}</h2>
          <p className="mt-2 text-base leading-7 text-ink">
            {t.contactBody(legalOwner.email)}{" "}
            <a href={`mailto:${legalOwner.email}`} className="font-semibold text-brand-action underline decoration-line underline-offset-4">
              {legalOwner.email}
            </a>
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">{t.contactNote}</p>
        </section>
      </main>
      <footer lang={locale} className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-navy underline decoration-line underline-offset-4">
          NEVIO
        </Link>
        <LegalLinks locale={locale} />
      </footer>
    </div>
  );
}
