import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuideShell } from "@/components/marketing/GuideShell";
import { buttonClassName } from "@/components/ui/button";
import { guideBySlug, guides } from "@/features/guides/guides";
import { formatDate } from "@/lib/i18n/format";
import { guidesText } from "@/lib/i18n/guides";
import { requestLocale } from "@/lib/i18n/request";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  // The URLs are the same in both languages, so the Spanish list holds every slug.
  return guides("es").map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await requestLocale();
  const guide = guideBySlug((await params).slug, locale);
  if (!guide) {
    return {};
  }
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guias/${guide.slug}` },
    robots: { index: true, follow: true },
  };
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Params }) {
  const locale = await requestLocale();
  const guide = guideBySlug((await params).slug, locale);
  if (!guide) {
    notFound();
  }
  const t = guidesText[locale];
  return (
    <GuideShell locale={locale} title={guide.title}>
      <header>
        <p className="text-sm font-medium text-muted">{t.checkedOn(formatDate(guide.checkedOn, locale))}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{guide.title}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">{guide.intro}</p>
      </header>
      {guide.sections.map((section) => (
        <section key={section.heading}>
          <h2 className="text-2xl font-bold tracking-tight text-navy">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-3 text-base leading-7 text-ink">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      <section className="rounded-card border border-line bg-brand-soft/50 p-5">
        <Link href={guide.tool.href} className={buttonClassName("primary")}>
          {guide.tool.label}
        </Link>
        <p className="mt-3 text-sm leading-6 text-ink">{t.ctaNote}</p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-navy">{t.limitsTitle}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
          {guide.limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-navy">{t.sourcesTitle}</h2>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-ink">
          {guide.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer" className="font-semibold text-brand-action underline decoration-line underline-offset-4">
                {source.title}
              </a>
              {" · "}
              {source.publisher}, {t.consulted(formatDate(source.consultedOn, locale))}
            </li>
          ))}
        </ul>
      </section>
    </GuideShell>
  );
}
