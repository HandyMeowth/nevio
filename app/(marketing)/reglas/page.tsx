import { ruleChanges } from "@/features/taxes/rules/changes";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { LegalLinks } from "@/components/legal/LegalPage";
import { buttonClassName } from "@/components/ui/button";
import { ruleCatalog, ruleChecks, ruleTopics } from "@/features/taxes/rules/catalog";
import { translateLine } from "@/lib/i18n/assumptions";
import { formatDate } from "@/lib/i18n/format";
import { requestLocale } from "@/lib/i18n/request";
import { rulesText } from "@/lib/i18n/rules";

export const metadata: Metadata = {
  title: "Las reglas fiscales detrás de cada cifra",
  description:
    "Las reglas que usa NEVIO para estimar el IVA, el IRPF y la cuota de autónomos: fuente oficial, periodo de aplicación y fecha de la última revisión de cada una.",
  alternates: { canonical: "/reglas" },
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
  const t = rulesText[locale];
  const rules = ruleCatalog();
  const date = (value: string) => formatDate(value, locale);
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

        <section aria-labelledby="changes-heading">
          <h2 id="changes-heading" className="text-2xl font-bold tracking-tight text-navy">
            {t.changesTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">{t.changesIntro}</p>
          <ol className="mt-5 space-y-4">
            {ruleChanges().map((change) => (
              <li key={`${change.date}-${change.title.en}`} className="rounded-card border border-line bg-surface p-5 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-action">{date(change.date)}</p>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-navy">{change.title[locale]}</h3>
                <p className="mt-2 text-sm leading-6 text-ink">{change.body[locale]}</p>
                <p className="mt-3 text-sm leading-6 text-muted">
                  <span className="font-semibold text-navy">{t.changesEffect}:</span> {change.effect[locale]}
                </p>
                <a
                  href={change.source.url}
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-brand-action underline decoration-line underline-offset-4"
                >
                  {change.source.title}
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-navy">{t.howTitle}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
            {t.how.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        {ruleTopics.map((topic) => (
          <section key={topic} className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-navy">{t.topics[topic]}</h2>
            {rules
              .filter((rule) => rule.topic === topic)
              .map((rule) => (
                <article key={rule.id} id={rule.id} className="rounded-card border border-line bg-surface p-5 shadow-card">
                  <h3 className="text-lg font-bold text-navy">{t.subjects[rule.subject] ?? rule.subject}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    {t.status[rule.status]} · {t.validity(date(rule.validFrom), rule.validTo ? date(rule.validTo) : null)} · {t.checked(date(rule.version))}
                  </p>
                  {rule.pendingLegalBasis ? (
                    <p className="mt-3 rounded-control bg-coral-soft px-3 py-2 text-sm leading-6 text-coral-ink">
                      {t.pending(translateLine(rule.pendingLegalBasis.reason, locale), date(rule.pendingLegalBasis.recheckOn))}
                    </p>
                  ) : null}
                  <h4 className="mt-4 text-sm font-semibold text-navy">{t.scope}</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
                    {rule.assumptions.map((line) => (
                      <li key={line}>{translateLine(line, locale)}</li>
                    ))}
                  </ul>
                  <h4 className="mt-4 text-sm font-semibold text-navy">{t.sources}</h4>
                  <ul className="mt-2 space-y-1 text-sm leading-6">
                    {rule.sources.map((source) => (
                      <li key={source.url}>
                        <a href={source.url} rel="noopener noreferrer" className="break-words font-medium text-brand-action underline decoration-line underline-offset-4">
                          {source.title}
                        </a>
                        <span className="text-muted"> · {source.publisher}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
          </section>
        ))}

        <section>
          <h2 className="text-lg font-semibold text-navy">{t.checksTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{t.checksIntro}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
            {ruleChecks(rules).map((check) => (
              <li key={check.date}>{t.checkLine(date(check.date), check.ruleIds.length)}</li>
            ))}
          </ul>
        </section>

        <Link href="/calculadoras" className={buttonClassName("primary")}>
          {t.cta}
        </Link>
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
