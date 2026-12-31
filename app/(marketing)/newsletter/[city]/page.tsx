import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { GuideShell } from "@/components/marketing/GuideShell";
import { listSentCityIssues } from "@/features/city/store";
import { FiscalIssueArchive, fiscalIssueMetadata } from "@/features/news/components/FiscalIssueArchive";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { isIssueDay } from "@/features/news/issues";
import { isNewsletterCity, type NewsletterCity } from "@/features/news/token";
import { formatDate } from "@/lib/i18n/format";
import { cityNewsText } from "@/lib/i18n/news";

type Params = Promise<{ city: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const slug = (await params).city;
  if (isIssueDay(slug)) {
    return fiscalIssueMetadata(slug);
  }
  if (!isNewsletterCity(slug)) {
    return {};
  }
  const t = cityNewsText[slug];
  return {
    title: t.formTitle,
    description: t.formBody,
    alternates: { canonical: `/newsletter/${slug}` },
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

async function CityHome({ city }: { city: NewsletterCity }) {
  await connection();
  const t = cityNewsText[city];
  const issues = await listSentCityIssues(city);
  return (
    <GuideShell locale="en" title={t.formTitle}>
      <div lang="en" className="space-y-8">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.formTitle}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.formBody}</p>
        </header>
        <NewsletterForm locale="en" edition={city} source="city" />
        {issues.length > 0 ? (
          <section>
            <h2 className="text-2xl font-bold tracking-tight text-navy">Past issues</h2>
            <ul className="mt-4 divide-y divide-line rounded-card border border-line bg-white">
              {issues.map((issue) => (
                <li key={issue.issueDay}>
                  <Link href={`/newsletter/${city}/${issue.issueDay}`} className="flex items-center justify-between gap-3 px-5 py-4 text-base font-semibold text-navy hover:text-brand-action">
                    <span>{formatDate(issue.issueDay, "en")}</span>
                    <span aria-hidden="true" className="text-brand-action">
                      &rarr;
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="text-base leading-7 text-muted">No issue has gone out yet.</p>
        )}
      </div>
    </GuideShell>
  );
}

async function Content({ params }: { params: Params }) {
  const slug = (await params).city;
  if (isNewsletterCity(slug)) {
    return <CityHome city={slug} />;
  }
  if (isIssueDay(slug)) {
    return <FiscalIssueArchive issueDay={slug} />;
  }
  notFound();
}
