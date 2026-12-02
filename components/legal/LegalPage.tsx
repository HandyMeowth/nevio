import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { DocumentLocale } from "@/components/layout/DocumentLocale";
import { formatDate } from "@/lib/i18n/format";
import { legalText, type LegalSection } from "@/lib/i18n/legal";
import type { UiLocale } from "@/lib/i18n/locale";
import { legalOwner, legalOwnerReady, legalUpdatedOn } from "@/lib/legal/owner";

export function LegalPage({ locale, kind }: { locale: UiLocale; kind: "privacy" | "legal" }) {
  const t = legalText[locale];
  const title = kind === "privacy" ? t.privacyTitle : t.legalTitle;
  const sections: readonly LegalSection[] = kind === "privacy" ? t.privacy(legalOwner) : t.legal();
  const owner = [
    [t.ownerLabels.name, legalOwner.name],
    [t.ownerLabels.taxId, legalOwner.taxId],
    [t.ownerLabels.address, legalOwner.address],
    [t.ownerLabels.email, legalOwner.email],
  ] as const;

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <DocumentLocale locale={locale} title={`${title} · NEVIO`} />
      <Wordmark />
      <main id="main" lang={locale} className="mt-12">
        <h1 className="text-4xl font-semibold tracking-tight text-navy">{title}</h1>
        <p className="mt-3 text-sm text-muted">{t.updated(formatDate(legalUpdatedOn, locale))}</p>
        {legalOwnerReady(legalOwner) ? null : (
          <p className="mt-6 rounded-card border border-line bg-coral-soft p-4 text-sm leading-6 text-coral-ink" role="note">
            {t.draft}
          </p>
        )}
        <dl className="mt-8 grid gap-x-6 gap-y-2 text-sm leading-6 sm:grid-cols-[10rem_minmax(0,1fr)]">
          {owner.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-semibold text-navy">{label}</dt>
              <dd className="break-words text-ink">{value.trim() || t.missing}</dd>
            </div>
          ))}
        </dl>
        {sections.map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="text-2xl font-semibold text-navy">{section.title}</h2>
            {section.items ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-ink">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-7 text-ink">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <p className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link href="/" className="text-navy underline decoration-line underline-offset-4">
            {t.home}
          </Link>
          <Link href={kind === "privacy" ? "/legal" : "/privacy"} className="text-navy underline decoration-line underline-offset-4">
            {kind === "privacy" ? t.legalTitle : t.privacyTitle}
          </Link>
        </p>
      </main>
    </div>
  );
}

/** The two links, for footers. */
export function LegalLinks({ locale }: { locale: UiLocale }) {
  const t = legalText[locale];
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1">
      <Link href="/privacy" className="underline decoration-line underline-offset-4">
        {t.privacyLink}
      </Link>
      <Link href="/legal" className="underline decoration-line underline-offset-4">
        {t.legalLink}
      </Link>
    </span>
  );
}
