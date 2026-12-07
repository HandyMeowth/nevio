import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight, BadgePercent, CalendarDays, FileText, HeartPulse, Landmark, Sparkles, Tag } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NewsHighlights } from "@/features/news/components/NewsHighlights";
import type { CurrencyTotals } from "@/features/finance/totals";
import type { AccountSnapshot } from "@/features/profile/account";
import { formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { overviewText } from "@/lib/i18n/overview";
import { overviewShortcutText } from "@/lib/i18n/overview-shortcuts";
import { shellText } from "@/lib/i18n/shell";

export function PersonalizedOverview({
  snapshot,
  totals,
  totalsMessage,
  highlight,
  done,
  hrefs,
  newsEmail,
}: {
  snapshot: AccountSnapshot;
  totals: CurrencyTotals[];
  totalsMessage: string | null;
  /** Shown right under the greeting, before the financial position. */
  highlight?: ReactNode;
  /** Checklist steps already behind the person: they drop off the list instead of staying open for ever. */
  done?: readonly string[];
  /** Where the shortcuts lead. The demo passes its own pages; the app uses its routes. */
  hrefs?: Partial<Record<string, string | null>>;
  /** Prefills the newsletter form with the signed-in address. */
  newsEmail?: string;
}) {
  const salaried = Boolean(snapshot.employment);
  const selfEmployed = Boolean(snapshot.business);
  const locale = uiLocale(snapshot.profile.preferredLanguage);
  const t = overviewText[locale];
  const checklist = t.checklist({ salaried, selfEmployed }).filter((item) => !done?.includes(item.id));
  const money = (minor: number, currency: string) => formatMoney(minor, currency, locale);
  const s = overviewShortcutText[locale];
  const shell = shellText[locale];
  const unlabeled = totals.filter((row) => row.uncategorizedMovements > 0);
  const shortcuts = [
    { id: "transactions", icon: ArrowLeftRight, tone: "bg-brand-soft text-brand-action" },
    { id: "invoices", icon: FileText, tone: "bg-sage-soft text-sage-ink" },
    { id: "taxes", icon: Landmark, tone: "bg-coral-soft text-coral-ink" },
    { id: "savings", icon: BadgePercent, tone: "bg-sage-soft text-sage-ink" },
    { id: "social-security", icon: HeartPulse, tone: "bg-brand-soft text-brand-action" },
    { id: "calendar", icon: CalendarDays, tone: "bg-sage-soft text-sage-ink" },
    { id: "copilot", icon: Sparkles, tone: "bg-coral-soft text-coral-ink" },
  ] as const;

  return (
    <div className="min-w-0 space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy sm:text-5xl">{t.hello(snapshot.profile.displayName)}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">
          {t.country(snapshot.profile.countryOfResidence)} · {t.taxJurisdiction} {t.country(snapshot.profile.taxJurisdiction)} · {t.situation({ salaried, selfEmployed })}
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">{t.jurisdictionNote(snapshot.profile.taxJurisdiction)}</p>
      </header>

      {snapshot.business && (snapshot.business.registrationStatus === "not_registered" || snapshot.business.registrationStatus === "unknown") ? (
        <Link
          href="/guias/alta-autonomo-paso-a-paso"
          className="flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-5 shadow-card hover:bg-brand-soft/40"
        >
          <span>
            <span className="block font-semibold text-navy">{locale === "es" ? "¿Aún no te has dado de alta?" : "Not registered yet?"}</span>
            <span className="mt-1 block text-sm leading-6 text-muted">
              {locale === "es"
                ? "Tu alta de autónomo en cinco pasos, en orden: Modelo 036, RETA y cuota reducida."
                : "Your autónomo registration in five steps, in order: Modelo 036, RETA and the reduced contribution."}
            </span>
          </span>
          <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-action" />
        </Link>
      ) : null}

      {highlight}

      {totalsMessage ? (
        <p className="text-sm text-danger" role="alert">
          {translateMessage(totalsMessage, locale)}
        </p>
      ) : null}

      {unlabeled.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-card border border-coral/30 bg-coral-soft p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3 text-sm text-coral-ink">
            <Tag aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>
              <span className="font-semibold">{t.unlabeledTitle}</span>
              {unlabeled.map((row) => (
                <span key={row.currency}>
                  {" "}
                  · {t.movements(row.uncategorizedMovements)} · {money(row.uncategorizedMinor, row.currency)}
                </span>
              ))}
            </span>
          </p>
          <Link href={hrefs?.transactions ?? "/transactions?uncategorized=1"} className={buttonClassName("primary", "shrink-0")}>
            {t.reviewUnlabeled}
          </Link>
        </div>
      ) : null}

      <NewsHighlights locale={locale} limit={2} defaultEmail={newsEmail} />

      <section aria-labelledby="shortcuts-heading">
        <h2 id="shortcuts-heading" className="text-lg font-semibold text-navy">
          {s.title}
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(({ id, icon: Icon, tone }) => (
            <li key={id}>
              <Link
                href={hrefs?.[id] ?? `/${id}`}
                className="group flex h-full items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-action/40"
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-control ${tone}`}>
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 font-semibold text-navy">
                    {shell.modules[id]}
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand-action" />
                  </span>
                  <span className="mt-0.5 block text-sm leading-5 text-muted">{s.hints[id]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {checklist.length > 0 ? (
        <Card className="p-5">
          <h2 className="text-lg font-semibold text-navy">{t.nextSteps}</h2>
          <ul className="mt-4 space-y-4">
            {checklist.map((item) => (
              <li key={item.id} className="min-w-0">
                <p className="text-sm font-semibold text-navy">
                  {item.title}{" "}
                  <span className="font-medium text-muted">· {item.state === "later" ? t.stateLater : item.state === "done" ? t.stateDone : t.stateOpen}</span>
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">{item.detail}</p>
                {item.href ? (
                  <Link href={item.href} className="mt-1 inline-flex text-sm font-semibold text-navy underline decoration-line underline-offset-4">
                    {item.linkLabel ?? t.edit}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
