import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { GuideShell } from "@/components/marketing/GuideShell";
import { buttonClassName } from "@/components/ui/button";
import { googleCalendarUrl } from "@/features/city/calendar";
import type { CityFeatured, CityImage, CityIssue, CityPlanAhead } from "@/features/city/issue";
import { isCityIssueDay } from "@/features/city/issue";
import { readCityIssue } from "@/features/city/issues";
import { readCityIssueRow } from "@/features/city/store";
import { readCityPreviewToken } from "@/features/city/token";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { isNewsletterCity } from "@/features/news/token";
import { weekdayIndex } from "@/features/taxes/rules/dates";
import { readCronSecret } from "@/lib/env/parse";
import { formatDate } from "@/lib/i18n/format";
import { cityNewsText } from "@/lib/i18n/news";
import { siteUrl } from "@/lib/site";

type Params = Promise<{ city: string; issue: string }>;
type SearchParams = Promise<{ token?: string | string[]; test?: string | string[]; utm_source?: string | string[] }>;

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const heading = "text-2xl font-bold tracking-tight text-navy";
const link = "font-semibold text-brand-action underline decoration-line underline-offset-4";

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function letterDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const month = match ? months[Number(match[2]) - 1] : undefined;
  if (!match || !month) {
    return iso;
  }
  return `${weekdays[weekdayIndex(iso)]} ${Number(match[3])} ${month}`;
}

function imageSrc(src: string): string {
  return src.startsWith("/city/") ? `${siteUrl}${src}` : src;
}

function cityName(city: CityIssue["city"]): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

function IssueImage({ image }: { image: CityImage }) {
  return (
    <figure className="mb-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imageSrc(image.src)} alt={image.alt} className="h-auto w-full max-w-[560px] rounded-[12px]" />
      {image.credit ? <figcaption className="mt-1.5 text-[11px] leading-4 text-muted">Photo: {image.credit}</figcaption> : null}
    </figure>
  );
}

function CalendarLink({ title, when, where, details }: { title: string; when: string; where: string; details: string }) {
  const href = googleCalendarUrl({ title, when, where, details });
  if (!href) {
    return null;
  }
  return (
    <a href={href} className="mt-2 inline-block text-brand-action underline underline-offset-4">
      Add to calendar
    </a>
  );
}

function FeaturedPick({ item }: { item: CityFeatured }) {
  return (
    <article className="mb-6">
      {item.image ? <IssueImage image={item.image} /> : null}
      <h3 className="text-[18px] font-bold leading-6 text-navy">
        <a href={item.url} rel="noopener noreferrer">
          {item.title}
        </a>
      </h3>
      <p className="mt-1.5 text-[13px] leading-5 text-muted">
        {letterDate(item.when)} · {item.where}
      </p>
      <p className="mt-2 text-base leading-7 text-ink">{item.body}</p>
      <CalendarLink title={item.title} when={item.when} where={item.where} details={item.body} />
    </article>
  );
}

function PlanPick({ item }: { item: CityPlanAhead }) {
  return (
    <article className="mb-6">
      {item.image ? <IssueImage image={item.image} /> : null}
      <h3 className="text-[18px] font-bold leading-6 text-navy">
        <a href={item.url} rel="noopener noreferrer">
          {item.title}
        </a>
      </h3>
      <p className="mt-1.5 text-[13px] leading-5 text-muted">
        Book by {letterDate(item.deadline)} · {letterDate(item.when)} · {item.where}
      </p>
      <p className="mt-2 text-base leading-7 text-ink">{item.body}</p>
      <CalendarLink title={item.title} when={item.when} where={item.where} details={item.body} />
    </article>
  );
}

function CityLetter({ issue }: { issue: CityIssue }) {
  return (
    <div lang="en" className="space-y-8">
      <section className="space-y-4">
        {issue.opening.map((line) => (
          <p key={line} className="text-base leading-7 text-ink">
            {line}
          </p>
        ))}
        <p className="text-base font-bold text-navy">Benoit</p>
      </section>
      {issue.cover ? <IssueImage image={issue.cover} /> : null}
      <section>
        <h2 className={heading}>This week</h2>
        <div className="mt-4">
          {issue.featured.map((item) => (
            <FeaturedPick key={item.title} item={item} />
          ))}
        </div>
      </section>
      {issue.planAhead.length > 0 ? (
        <section>
          <h2 className={heading}>Plan Ahead</h2>
          <div className="mt-4">
            {issue.planAhead.map((item) => (
              <PlanPick key={item.title} item={item} />
            ))}
          </div>
        </section>
      ) : null}
      <section className="mb-6">
        <h2 className={heading}>{issue.admin.title}</h2>
        <p className="mt-4 text-base leading-7 text-ink">{issue.admin.body}</p>
        <a href={issue.admin.url} className={`mt-3 inline-block text-sm ${link}`}>
          {issue.admin.url}
        </a>
      </section>
      {issue.also.map((group) => (
        <section key={group.category}>
          <h2 className={heading}>{group.category}</h2>
          <div className="mt-4">
            {group.items.map((item) => (
              <p key={item.url + item.label} className="mb-2 text-base leading-7 text-ink">
                <a href={item.url} rel="noopener noreferrer" className={link}>
                  {item.label}
                </a>
                {" · "}
                <span className="text-muted">{item.note}</span>
              </p>
            ))}
          </div>
        </section>
      ))}
      <p className="text-base leading-7 text-ink">
        Know someone in {cityName(issue.city)}? Forward this issue or share{" "}
        <a href={`${siteUrl}/newsletter`} className={link}>
          {siteUrl.replace("https://", "")}/newsletter
        </a>
        .
      </p>
    </div>
  );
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
  const testStatus = first(query.test);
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
          <CityLetter issue={stored} />
        </div>
      ) : (
        <div lang="en" className="space-y-10">
          <div className="space-y-3 rounded-card border border-line bg-cream px-4 py-4">
            <p className="text-sm font-bold uppercase tracking-wide text-navy">Draft</p>
            <p className="text-sm leading-6 text-muted">This issue is not public. A test copy goes only to the NEVIO owner.</p>
            {testStatus === "sent" ? <p className="text-sm text-navy">The test copy was sent.</p> : null}
            {testStatus === "failed" ? <p className="text-sm text-coral-ink">The test copy could not be sent.</p> : null}
            {preview ? (
              <form method="post" action="/api/newsletter/city-test">
                <input type="hidden" name="city" value={stored.city} />
                <input type="hidden" name="issue" value={stored.issueDay} />
                <input type="hidden" name="token" value={token} />
                <button type="submit" className={buttonClassName("primary")}>
                  Send test to me
                </button>
              </form>
            ) : null}
          </div>
          <header>
            <p className="text-sm font-semibold text-brand-action">{name}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{stored.subject}</h1>
            <p className="mt-3 text-lg leading-8 text-muted">{formatDate(stored.issueDay, "en")}</p>
          </header>
          <CityLetter issue={stored} />
        </div>
      )}
    </GuideShell>
  );
}
