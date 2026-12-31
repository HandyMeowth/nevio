import { googleCalendarUrl } from "@/features/city/calendar";
import type { CityFeatured, CityIssue, CityPlanAhead } from "@/features/city/issue";
import { buttonClassName } from "@/components/ui/button";
import { formatDate } from "@/lib/i18n/format";
import { siteUrl } from "@/lib/site";

const heading = "text-2xl font-bold tracking-tight text-navy";
const card = "rounded-card border border-line bg-white p-5";
const link = "font-semibold text-brand-action underline decoration-line underline-offset-4";

function cityName(city: CityIssue["city"]): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

function CalendarLink({ title, when, where, details }: { title: string; when: string; where: string; details: string }) {
  const href = googleCalendarUrl({ title, when, where, details });
  if (!href) {
    return null;
  }
  return (
    <a href={href} className={`mt-3 inline-flex ${buttonClassName("primary")}`}>
      Add to calendar
    </a>
  );
}

function FeaturedCard({ item }: { item: CityFeatured }) {
  return (
    <article className={card}>
      <p className="text-xs font-bold text-brand-action">
        {formatDate(item.when, "en")} · {item.where}
      </p>
      <h3 className="mt-1 text-lg font-bold text-navy">
        <a href={item.url} rel="noopener noreferrer" className={link}>
          {item.title}
        </a>
      </h3>
      <p className="mt-2 text-base leading-7 text-ink">{item.body}</p>
      <CalendarLink title={item.title} when={item.when} where={item.where} details={item.body} />
    </article>
  );
}

function PlanCard({ item }: { item: CityPlanAhead }) {
  return (
    <article className={card}>
      <p className="text-xs font-bold text-brand-action">
        Deadline {formatDate(item.deadline, "en")} · {formatDate(item.when, "en")} · {item.where}
      </p>
      <h3 className="mt-1 text-lg font-bold text-navy">
        <a href={item.url} rel="noopener noreferrer" className={link}>
          {item.title}
        </a>
      </h3>
      <p className="mt-2 text-base leading-7 text-ink">{item.body}</p>
      <CalendarLink title={item.title} when={item.when} where={item.where} details={item.body} />
    </article>
  );
}

export function CityIssueView({
  issue,
  draft,
  previewToken,
  testStatus,
}: {
  issue: CityIssue;
  draft: boolean;
  previewToken?: string;
  testStatus?: string;
}) {
  const name = issue.city === "madrid" ? "NEVIO Madrid" : "NEVIO Barcelona";
  return (
    <div lang="en" className="space-y-10">
      {draft ? (
        <div className="space-y-3 rounded-card border border-line bg-cream px-4 py-4">
          <p className="text-sm font-bold uppercase tracking-wide text-navy">Draft</p>
          <p className="text-sm leading-6 text-muted">This issue is not public. A test copy goes only to the NEVIO owner.</p>
          {testStatus === "sent" ? <p className="text-sm text-navy">The test copy was sent.</p> : null}
          {testStatus === "failed" ? <p className="text-sm text-coral-ink">The test copy could not be sent.</p> : null}
          {previewToken ? (
            <form method="post" action="/api/newsletter/city-test">
              <input type="hidden" name="city" value={issue.city} />
              <input type="hidden" name="issue" value={issue.issueDay} />
              <input type="hidden" name="token" value={previewToken} />
              <button type="submit" className={buttonClassName("primary")}>
                Send test to me
              </button>
            </form>
          ) : null}
        </div>
      ) : null}
      <header>
        <p className="text-sm font-semibold text-brand-action">{name}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{issue.subject}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">{formatDate(issue.issueDay, "en")}</p>
      </header>
      <section className="space-y-4">
        {issue.opening.map((line) => (
          <p key={line} className="text-base leading-7 text-ink">
            {line}
          </p>
        ))}
        <p className="text-base font-bold text-navy">Benoit</p>
      </section>
      <section className="space-y-4">
        <h2 className={heading}>This week</h2>
        {issue.featured.map((item) => (
          <FeaturedCard key={item.title} item={item} />
        ))}
      </section>
      {issue.planAhead.length > 0 ? (
        <section className="space-y-4">
          <h2 className={heading}>Plan Ahead</h2>
          {issue.planAhead.map((item) => (
            <PlanCard key={item.title} item={item} />
          ))}
        </section>
      ) : null}
      <section className="space-y-4">
        <h2 className={heading}>{issue.admin.title}</h2>
        <div className={card}>
          <p className="text-base leading-7 text-ink">{issue.admin.body}</p>
          <a href={issue.admin.url} className={`mt-3 inline-block text-sm ${link}`}>
            {issue.admin.url}
          </a>
        </div>
      </section>
      {issue.also.map((group) => (
        <section key={group.category}>
          <h2 className={heading}>{group.category}</h2>
          <ul className="mt-4 space-y-2 text-base leading-7">
            {group.items.map((item) => (
              <li key={item.url + item.label}>
                <a href={item.url} rel="noopener noreferrer" className={link}>
                  {item.label}
                </a>
                {" · "}
                <span className="text-muted">{item.note}</span>
              </li>
            ))}
          </ul>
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
