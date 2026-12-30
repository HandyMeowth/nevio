import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BeckhamCheck } from "@/components/marketing/BeckhamCheck";
import { GuideShell } from "@/components/marketing/GuideShell";
import { buttonClassName } from "@/components/ui/button";
import { articleBySlug, articles } from "@/features/guides/articles";
import { guideBySlug, guides, type Guide } from "@/features/guides/guides";
import { formatDate } from "@/lib/i18n/format";
import { guidesText } from "@/lib/i18n/guides";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { newsText } from "@/lib/i18n/news";
import { requestLocale } from "@/lib/i18n/request";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  // The URLs are the same in both languages, so the Spanish list holds every guide slug.
  // Articles exist once, in English.
  return [...guides("es"), ...articles].map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await requestLocale();
  const slug = (await params).slug;
  const guide = guideBySlug(slug, locale) ?? articleBySlug(slug);
  if (!guide) {
    return {};
  }
  return {
    // A long title keeps its words in search results by dropping the " · NEVIO" suffix.
    title: guide.title.length > 60 ? { absolute: guide.title } : guide.title,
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
  const slug = (await params).slug;
  const article = articleBySlug(slug);
  const guide: Guide | null = guideBySlug(slug, locale) ?? article;
  if (!guide) {
    notFound();
  }
  // An article is written once, in English: its labels and dates follow its language.
  const lang = article ? "en" : locale;
  const t = guidesText[lang];
  return (
    <GuideShell locale={locale} title={guide.title}>
      <div lang={lang} className="space-y-8">
        <header>
          {article ? (
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted">
              <span className="font-semibold text-brand-action">{t.categories[article.category]}</span>
              {locale !== "en" ? (
                <span lang={locale} className="rounded-pill bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-action">
                  {guidesText[locale].englishTag}
                </span>
              ) : null}
              <span>{t.articleCheckedOn(formatDate(guide.checkedOn, "en"))}</span>
            </p>
          ) : (
            <p className="text-sm font-medium text-muted">{t.checkedOn(formatDate(guide.checkedOn, locale))}</p>
          )}
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{guide.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{guide.intro}</p>
        </header>
        {article?.widget === "beckham-check" ? <BeckhamCheck /> : null}
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-bold tracking-tight text-navy">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-7 text-ink">
                {paragraph}
              </p>
            ))}
            {section.bars ? <Bars bars={section.bars} /> : null}
            {section.link ? (
              <p className="mt-3 text-base leading-7">
                <Link href={section.link.href} className="font-semibold text-brand-action underline decoration-line underline-offset-4">
                  {section.link.label}
                </Link>
              </p>
            ) : null}
          </section>
        ))}
        <section className="rounded-card border border-line bg-brand-soft/50 p-5">
          <Link href={guide.tool.href} className={buttonClassName("primary")}>
            {guide.tool.label}
          </Link>
          <p className="mt-3 text-sm leading-6 text-ink">{t.ctaNote}</p>
        </section>
        <section lang={locale} className="space-y-3">
          <p className="text-base font-semibold leading-7 text-navy">{newsText[locale].guideFormLead}</p>
          <NewsletterForm locale={locale} source="guias" />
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
                {source.publisher}, {t.consulted(formatDate(source.consultedOn, lang))}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </GuideShell>
  );
}

/** Counts as horizontal bars: the longest bar is the largest count, and each count is written out. */
function Bars({ bars }: { bars: readonly { label: string; value: number }[] }) {
  const max = Math.max(...bars.map((bar) => bar.value), 1);
  return (
    <ul className="mt-5 space-y-3 rounded-card border border-line bg-white p-5">
      {bars.map((bar) => (
        <li key={bar.label}>
          <div className="flex items-baseline justify-between gap-4 text-sm leading-6 text-ink">
            <span>{bar.label}</span>
            <span className="font-semibold tabular-nums text-navy">{bar.value}</span>
          </div>
          <div className="mt-1 h-2 rounded-pill bg-brand-soft" aria-hidden="true">
            <div className="h-2 rounded-pill bg-brand-action" style={{ width: `${Math.round((bar.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
