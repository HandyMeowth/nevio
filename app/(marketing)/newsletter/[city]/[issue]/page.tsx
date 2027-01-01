import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { GuideShell } from "@/components/marketing/GuideShell";
import { CityIssueView } from "@/features/city/components/CityIssueView";
import { isCityIssueDay } from "@/features/city/issue";
import { readCityIssue } from "@/features/city/issues";
import { readCityIssueRow } from "@/features/city/store";
import { readCityPreviewToken } from "@/features/city/token";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { isNewsletterCity } from "@/features/news/token";
import { readCronSecret } from "@/lib/env/parse";
import { formatDate } from "@/lib/i18n/format";
import { cityNewsText } from "@/lib/i18n/news";

type Params = Promise<{ city: string; issue: string }>;
type SearchParams = Promise<{ token?: string | string[]; test?: string | string[]; utm_source?: string | string[] }>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SearchParams }): Promise<Metadata> {
  const { city, issue } = await params;
  if (!isNewsletterCity(city) || !isCityIssueDay(issue)) {
    return {};
  }
  const stored = readCityIssue(city, issue);
  const row = await readCityIssueRow(city, issue);
  const token = first((await searchParams).token);
  const secret = readCronSecret(process.env) ?? "";
  const preview = readCityPreviewToken(secret, city, issue, token);
  if (!stored || (!row?.sentAt && !preview)) {
    return { robots: { index: false, follow: false } };
  }
  const t = cityNewsText[city];
  return {
    title: stored.subject,
    description: t.formBody,
    alternates: { canonical: `/newsletter/${city}/${issue}` },
    robots: row?.sentAt ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default function Page({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  await connection();
  const { city, issue } = await params;
  if (!isNewsletterCity(city) || !isCityIssueDay(issue)) {
    notFound();
  }
  const stored = readCityIssue(city, issue);
  if (!stored) {
    notFound();
  }
  const query = await searchParams;
  const token = first(query.token);
  const secret = readCronSecret(process.env) ?? "";
  const preview = readCityPreviewToken(secret, city, issue, token);
  const row = await readCityIssueRow(city, issue);
  const sent = Boolean(row?.sentAt);
  if (!sent && !preview) {
    notFound();
  }
  const t = cityNewsText[city];
  const source = first(query.utm_source) || "issue";
  const name = city === "madrid" ? "NEVIO Madrid" : "NEVIO Barcelona";
  return (
    <GuideShell locale="en" title={stored.subject || t.formTitle}>
      {sent ? (
        <div lang="en" className="space-y-8">
          <header>
            <p className="text-sm font-semibold text-brand-action">{name}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{stored.subject}</h1>
            <p className="mt-3 text-lg leading-8 text-muted">{formatDate(stored.issueDay, "en")}</p>
          </header>
          <NewsletterForm locale="en" edition={city} source={source} />
          <div className="[&>div>header]:hidden">
            <CityIssueView issue={stored} draft={false} previewToken={preview ? token : undefined} testStatus={first(query.test)} />
          </div>
        </div>
      ) : (
        <CityIssueView issue={stored} draft={!sent} previewToken={preview ? token : undefined} testStatus={first(query.test)} />
      )}
    </GuideShell>
  );
}
