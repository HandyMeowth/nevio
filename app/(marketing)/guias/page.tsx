import type { Metadata } from "next";
import { Suspense } from "react";
import {
  GuideSearch,
  type GuideGroup,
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
  const headings = (sections: readonly { heading: string }[]) => sections.map((section) => section.heading).join(" ");
  const items: GuideSearchItem[] = [
    ...guides(locale).map((guide) => ({
      slug: guide.slug,
      title: guide.title,
      description: guide.description,
      group: t.guidesHeading,
      groupKey: "guides",
      extra: headings(guide.sections),
    })),
    ...articles.map((article) => ({
      slug: article.slug,
      title: article.title,
      description: article.description,
      group: t.categories[article.category],
      groupKey: article.category,
      lang: "en" as const,
      extra: headings(article.sections),
    })),
  ];
  // "Venir a España" stays last: NEVIO is for autónomos already in Spain.
  const groups: GuideGroup[] = [
    { key: "guides", label: t.guidesHeading },
    ...articleCategories.map((category) => ({ key: category, label: t.categories[category] })),
  ];
  return (
    <GuideShell locale={locale} title={title} wide>
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-muted">Guías</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{title}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">Cortas y fechadas. Cada cifra sale de una regla pública de NEVIO, con su fuente oficial.</p>
      </header>
      <GuideSearch items={items} groups={groups} locale={locale} />
    </GuideShell>
  );
}
