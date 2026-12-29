import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuideShell } from "@/components/marketing/GuideShell";
import { NewsletterForm } from "@/features/news/components/NewsletterForm";
import { weeklyDigest } from "@/features/news/digest";
import { isIssueDay, readNewsletterIssue } from "@/features/news/issues";
import { formatDate } from "@/lib/i18n/format";
import { newsText } from "@/lib/i18n/news";
import { requestLocale } from "@/lib/i18n/request";

type Params = Promise<{ issue: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const issueDay = (await params).issue;
  if (!isIssueDay(issueDay)) {
    return {};
  }
  const locale = await requestLocale();
  const t = newsText[locale];
  return {
    title: `${t.issueOf(formatDate(issueDay, locale))} · ${t.pageTitle}`,
    description: t.issueIntro,
    alternates: { canonical: `/newsletter/${issueDay}` },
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

const heading = "text-2xl font-bold tracking-tight text-navy";
const card = "rounded-card border border-line bg-white p-5";
const link = "font-semibold text-brand-action underline decoration-line underline-offset-4";

/** One Tuesday issue as a public page: the same blocks as the email, without the reader's own region. */
async function Content({ params }: { params: Params }) {
  const issueDay = (await params).issue;
  const stored = await readNewsletterIssue(issueDay);
  if (!stored) {
    notFound();
  }
  const locale = await requestLocale();
  const t = newsText[locale];
  const es = locale === "es";
  const digest = weeklyDigest(stored.issueDay, stored.news);
  const date = (value: string) => formatDate(value, locale);
  const title = t.issueOf(date(digest.issueDay));
  return (
    <GuideShell locale={locale} title={title}>
      <div lang={locale} className="space-y-10">
        <header>
          <p className="text-sm font-semibold text-brand-action">{t.issueEyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted">{t.issueIntro}</p>
        </header>
        <section className="space-y-4">
          {digest.changes.length === 0 ? (
            <p className="text-base leading-7 text-muted">{t.issueNoChange}</p>
          ) : (
            digest.changes.map((change) => (
              <article key={change.id} className={card}>
                <p className="text-xs font-bold text-brand-action">{date(change.date)}</p>
                <h2 className="mt-1 text-lg font-bold text-navy">{change.title[locale]}</h2>
                <p className="mt-2 text-base leading-7 text-ink">{change.body[locale]}</p>
                <a href={change.source.url} rel="noopener noreferrer" className={`mt-3 inline-block text-sm ${link}`}>
                  {t.source}: {change.source.publisher}
                </a>
              </article>
            ))
          )}
        </section>
        {digest.news.length > 0 ? (
          <section>
            <h2 className={heading}>{t.issueNews}</h2>
            <ul className="mt-4 space-y-3 text-base leading-7 text-ink">
              {digest.news.map((item) => (
                <li key={item.url}>
                  <a href={item.url} rel="noopener noreferrer" className={link}>
                    {item.title}
                  </a>
                  {" · "}
                  <span className="text-muted">{item.source}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {digest.livingTip ? (
          <section>
            <h2 className={heading}>{t.issueLiving}</h2>
            <div className={`mt-4 ${card}`}>
              <a href={digest.livingTip.url} className={`text-lg ${link}`}>
                {digest.livingTip.title}
              </a>
              <p className="mt-2 text-base leading-7 text-ink">{digest.livingTip.description}</p>
            </div>
          </section>
        ) : null}
        {digest.deadlines.length > 0 ? (
          <section>
            <h2 className={heading}>{t.deadlinesTitle}</h2>
            <ul className="mt-4 space-y-2">
              {digest.deadlines.map((item) => (
                <li key={`${item.models}-${item.fiscalYear}-${item.quarter}-${item.dueOn}`} className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-navy px-4 py-3 text-sm text-white">
                  <span>
                    <strong>Modelo {es ? item.models : item.models.replace(" y ", " and ")}</strong>
                    {" · "}
                    {es ? `${item.quarter}.º trimestre ${item.fiscalYear}` : `Q${item.quarter} ${item.fiscalYear}`}
                  </span>
                  <span className="text-white/80">{es ? `hasta el ${date(item.dueOn)}` : `by ${date(item.dueOn)}`}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <section>
          <h2 className={heading}>{t.issueMoney}</h2>
          <div className={`mt-4 ${card}`}>
            <a href={digest.moneyTip.url} className={`text-lg ${link}`}>
              {digest.moneyTip.title}
            </a>
            <p className="mt-2 text-base leading-7 text-ink">{digest.moneyTip.description}</p>
          </div>
        </section>
        {digest.guides.length > 0 ? (
          <section>
            <h2 className={heading}>{t.issueGuides}</h2>
            <ul className="mt-4 space-y-2 text-base leading-7">
              {digest.guides.map((guide) => (
                <li key={guide.url}>
                  <a href={guide.url} className={link}>
                    {guide.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <section className="space-y-4">
          <h2 className={heading}>{t.issueSubscribeTitle}</h2>
          <NewsletterForm locale={locale} source="issue" />
          <Link href="/newsletter" className={`inline-block text-sm ${link}`}>
            {t.allIssues}
          </Link>
        </section>
      </div>
    </GuideShell>
  );
}
