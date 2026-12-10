import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  GuideSearch,
  type GuideSearchItem,
} from "@/components/marketing/GuideSearch";
import { GuideShell } from "@/components/marketing/GuideShell";
import { articleCategories, articles } from "@/features/guides/articles";
import { guides } from "@/features/guides/guides";
import { guidesText } from "@/lib/i18n/guides";
import { requestLocale } from "@/lib/i18n/request";

const title = "Guías para autónomos, con fuentes oficiales";

export const metadata: Metadata = {
  title,
  description:
    "Guías para autónomos en España: alta, declaraciones, gastos deducibles, venir a España desde otro país y cambios de ley, con su fuente oficial.",
  alternates: { canonical: "/guias" },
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
  const t = guidesText[locale];
  const headings = (sections: readonly { heading: string }[]) =>
    sections.map((section) => section.heading).join(" ");
  const items: GuideSearchItem[] = [
    ...guides(locale).map((guide) => ({
      slug: guide.slug,
      title: guide.title,
      description: guide.description,
      group: t.guidesHeading,
      extra: headings(guide.sections),
    })),
    ...articles.map((article) => ({
      slug: article.slug,
      title: article.title,
      description: article.description,
      group: t.categories[article.category],
      lang: "en" as const,
      extra: headings(article.sections),
    })),
  ];
  return (
    <GuideShell locale={locale} title={title}>
      <header>
        <p className="text-sm font-medium text-muted">Guías</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">
          {title}
        </h1>
        <p className="mt-3 text-lg leading-8 text-muted">
          Cortas y fechadas. Cada cifra sale de una regla pública de NEVIO, con
          su fuente oficial.
        </p>
      </header>

      <GuideSearch
        items={items}
        locale={locale}
      >
        <section aria-labelledby="guides-heading">
          <h2
            id="guides-heading"
            className="text-2xl font-bold tracking-tight text-navy"
          >
            {t.guidesHeading}
          </h2>
          <ul className="mt-4 space-y-4">
            {guides(locale).map((guide) => (
              <li
                key={guide.slug}
                className="rounded-card border border-line bg-surface p-5 shadow-card"
              >
                <h3 className="text-xl font-bold tracking-tight text-navy">
                  <Link
                    href={`/guias/${guide.slug}`}
                    className="underline decoration-line underline-offset-4"
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {guide.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="articles-heading">
          <h2
            id="articles-heading"
            className="text-2xl font-bold tracking-tight text-navy"
          >
            {t.articlesHeading}
          </h2>
          <p className="mt-2 text-base leading-7 text-muted">
            {t.articlesIntro}
          </p>
          {articleCategories.map((category) => {
            const inCategory = articles.filter(
              (article) => article.category === category,
            );
            if (inCategory.length === 0) {
              return null;
            }
            return (
              <div key={category} className="mt-6">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-action">
                  {t.categories[category]}
                </h3>
                <ul className="mt-3 space-y-4">
                  {inCategory.map((article) => (
                    <li
                      key={article.slug}
                      lang="en"
                      className="rounded-card border border-line bg-surface p-5 shadow-card"
                    >
                      <p className="text-xl font-bold tracking-tight text-navy">
                        <Link
                          href={`/guias/${article.slug}`}
                          className="underline decoration-line underline-offset-4"
                        >
                          {article.title}
                        </Link>
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted">
                        {article.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      </GuideSearch>
    </GuideShell>
  );
}
