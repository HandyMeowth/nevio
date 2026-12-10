import { AlertTriangle, CheckCircle2, Eye, Search } from "lucide-react";
import { haciendaViewSources, type HaciendaView } from "@/features/taxes/hacienda-view";
import { formatMoney } from "@/lib/i18n/format";
import { haciendaViewText } from "@/lib/i18n/hacienda-view";
import type { UiLocale } from "@/lib/i18n/locale";

/** What third parties report about you, next to your own figures. The same card in the app and the demo. */
export function HaciendaViewCard({ locale, view }: { locale: UiLocale; view: HaciendaView }) {
  const t = haciendaViewText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const open = view.checks.length;
  const stop = view.checks.some((check) => check.level === "stop");
  const own = view.ownIncomeMinor ?? 0;
  const top = Math.max(view.reportedIncomeMinor, own, 1);

  return (
    <section aria-labelledby="hacienda-view-title" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="hacienda-view-title" className="flex items-center gap-2 text-lg font-semibold text-navy">
            <Eye aria-hidden="true" className="h-5 w-5 text-brand-action" />
            {t.title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
        </div>
        <p className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${open === 0 ? "bg-emerald-50 text-emerald-800" : stop ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-900"}`}>
          {open === 0 ? <CheckCircle2 aria-hidden="true" className="h-4 w-4" /> : <AlertTriangle aria-hidden="true" className="h-4 w-4" />}
          {open === 0 ? t.allGood : t.toCheck(open)}
        </p>
      </div>

      {view.clients.length === 0 ? (
        <p className="mt-4 rounded-card bg-cream p-4 text-sm leading-6 text-ink">{t.noInvoices}</p>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <dl className="space-y-3 text-sm">
              <div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink">{t.reported}</dt>
                  <dd className="font-semibold tabular-nums text-navy">{money(view.reportedIncomeMinor)}</dd>
                </div>
                <div aria-hidden="true" className="mt-1 h-2.5 rounded-full bg-cream">
                  <div className="h-2.5 rounded-full bg-navy/80" style={{ width: `${Math.max(2, (view.reportedIncomeMinor / top) * 100)}%` }} />
                </div>
              </div>
              {view.ownIncomeMinor !== null ? (
                <div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink">{t.own}</dt>
                    <dd className="font-semibold tabular-nums text-navy">{money(own)}</dd>
                  </div>
                  <div aria-hidden="true" className="mt-1 h-2.5 rounded-full bg-cream">
                    <div className={`h-2.5 rounded-full ${stop ? "bg-red-500" : "bg-[#16a34a]"}`} style={{ width: `${Math.max(2, (own / top) * 100)}%` }} />
                  </div>
                </div>
              ) : null}
            </dl>
            {view.ownIncomeMinor !== null && !stop ? <p className="mt-3 text-sm leading-6 text-emerald-800">{t.incomeMatch}</p> : null}

            {open > 0 ? (
              <ul className="mt-4 space-y-3">
                {view.checks.map((check) => (
                  <li key={check.id} className={`rounded-card border p-3 ${check.level === "stop" ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}`}>
                    <p className="flex items-start gap-2 text-sm font-semibold text-navy">
                      <Search aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                      {t.checks[check.id].title}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-ink">{t.checks[check.id].body(check, money)}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-navy">{t.clientsTitle}</h3>
            <ul className="mt-2 divide-y divide-line text-sm">
              {view.clients.slice(0, 6).map((client) => (
                <li key={client.client} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-navy">{client.client}</span>
                    <span className={`text-xs ${client.channel ? "text-brand-action" : "text-muted"}`}>{client.channel ? t.channel[client.channel] : t.noChannel}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-navy">{money(client.baseMinor)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-muted">
        {t.caveat} {t.sources}{" "}
        {haciendaViewSources.map((source, index) => (
          <span key={source.url}>
            {index > 0 ? " · " : ""}
            <a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
              {source.title}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
