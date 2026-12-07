import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import type { MovementSuggestion } from "@/features/finance/suggestions";
import type { UiLocale } from "@/lib/i18n/locale";
import { suggestionsText } from "@/lib/i18n/suggestions";
import { transactionsText } from "@/lib/i18n/transactions";

/** What NEVIO proposes for one movement, with the button that accepts it. The same in the app and the demo. */
export function SuggestionLine({ suggestion, locale, accept }: { suggestion: MovementSuggestion; locale: UiLocale; accept?: ReactNode }) {
  const t = suggestionsText[locale];
  const all = transactionsText[locale];
  const parts = [
    suggestion.category ? (all.categories[suggestion.category] ?? suggestion.category) : null,
    suggestion.activityScope ? all.scopes[suggestion.activityScope] : null,
    suggestion.vatTreatment ? all.vat[suggestion.vatTreatment] : null,
    suggestion.withholdingPercent ? `IRPF −${suggestion.withholdingPercent} %` : null,
  ].filter((part): part is string => part !== null);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control bg-sage-soft/60 px-3 py-2 text-xs">
      <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-sage-ink" />
      <p className="min-w-0 flex-1 leading-5 text-ink">
        <span className="font-semibold text-navy">{t.proposes}:</span> {parts.join(" · ")}
        <span className="text-muted"> ({t.sources[suggestion.source]})</span>
        {suggestion.foreignSupplier ? <span className="block text-muted">{t.foreign}</span> : null}
      </p>
      {accept}
    </div>
  );
}

/** The card above the list: how many movements NEVIO sorted, and the button that accepts them all. */
export function SuggestionsBanner({ count, locale, action, note }: { count: number; locale: UiLocale; action: ReactNode; note?: ReactNode }) {
  const t = suggestionsText[locale];
  return (
    <section aria-labelledby="suggestions-heading" className="rounded-card border border-sage/40 bg-sage-soft/50 p-5 shadow-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h2 id="suggestions-heading" className="flex items-center gap-2 text-lg font-semibold text-navy">
            <Sparkles aria-hidden="true" className="h-5 w-5 text-sage-ink" />
            {t.bannerTitle(count)}
          </h2>
          <p className="mt-1 text-sm leading-6 text-ink">{t.bannerIntro}</p>
          {note}
        </div>
        <div className="shrink-0">{action}</div>
      </div>
    </section>
  );
}
