import Link from "next/link";
import type { ChainCheck } from "@/features/invoices/records";
import type { UiLocale } from "@/lib/i18n/locale";
import { recordsText } from "@/lib/i18n/records";

/** The state of the user's chain of invoicing records, the same card in the app and in the demo. */
export function RecordsCard({ check, locale }: { check: ChainCheck; locale: UiLocale }) {
  const t = recordsText[locale];
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card">
      <h2 className="text-lg font-semibold text-navy">{t.title}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      {check.records === 0 ? (
        <p className="mt-3 text-sm leading-6 text-ink">{t.none}</p>
      ) : (
        <div className="mt-3 space-y-1 text-sm leading-6">
          <p className="text-ink">{t.count(check.records, check.cancellations)}</p>
          <p className={check.intact ? "font-medium text-sage-ink" : "font-medium text-danger"} role={check.intact ? undefined : "alert"}>
            {check.intact ? t.intact : t.broken(check.brokenAt ?? 0)}
          </p>
          {check.lastHash ? (
            <p className="break-all text-muted">
              {t.last}: <span className="font-mono text-xs text-ink">{check.lastHash}</span>
            </p>
          ) : null}
        </div>
      )}
      <p className="mt-3 text-sm leading-6 text-muted">{t.notSent}</p>
      <Link href="/verifactu" className="mt-2 inline-block text-sm font-medium text-sage-ink underline underline-offset-2">
        {t.more}
      </Link>
    </section>
  );
}
