import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuideShell } from "@/components/marketing/GuideShell";
import { EventSubmitForm } from "@/features/city/components/EventSubmitForm";
import { isNewsletterCity, type NewsletterCity } from "@/features/news/token";

type Params = Promise<{ city: string }>;
type SearchParams = Promise<{ utm_source?: string | string[] }>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function cityName(city: NewsletterCity): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const slug = (await params).city;
  if (!isNewsletterCity(slug)) {
    return {};
  }
  return {
    title: "Submit your event",
    description: `Running something in ${cityName(slug)} that expats would enjoy? Send it. If it fits, it goes in a Thursday issue. It is free, and we cannot promise a spot.`,
    alternates: { canonical: `/newsletter/${slug}/submit` },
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
  const slug = (await params).city;
  if (!isNewsletterCity(slug)) {
    notFound();
  }
  const source = first((await searchParams).utm_source);
  const city = cityName(slug);
  return (
    <GuideShell locale="en" title="Submit your event">
      <div lang="en" className="space-y-8">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight text-navy">Submit your event</h1>
          <p className="mt-3 text-lg leading-8 text-muted">
            Running something in {city} that expats would enjoy? Send it. If it fits, it goes in a Thursday issue. It is free, and we cannot promise a spot.
          </p>
        </header>
        <EventSubmitForm city={slug} source={source} />
      </div>
    </GuideShell>
  );
}
