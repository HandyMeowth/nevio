"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TransactionList, type TransactionListItem } from "@/features/finance/components/TransactionList";
import { PillCount, pillClassName, transactionFilterIds } from "@/features/finance/components/TransactionFilterPills";
import { SuggestionLine, SuggestionsBanner } from "@/features/finance/components/SuggestionLine";
import type { MovementSuggestion } from "@/features/finance/suggestions";
import type { UiLocale } from "@/lib/i18n/locale";
import { suggestionsText } from "@/lib/i18n/suggestions";
import { transactionViewText, type TransactionFilterId } from "@/lib/i18n/transaction-view";

const keep: Record<TransactionFilterId, (item: TransactionListItem) => boolean> = {
  all: () => true,
  unreviewed: (item) => item.activityScope === "unreviewed",
  uncategorized: (item) => item.category === "uncategorized",
  missingVat: (item) => item.activityScope === "business" && item.vatTreatment === null,
  business: (item) => item.activityScope === "business",
  personal: (item) => item.activityScope === "personal",
};

const green = "bg-[#16a34a]! text-white! hover:bg-[#15803d]!";

/** The proposal applied in the page, as the app saves it. */
function applySuggestion(item: TransactionListItem, suggestion: MovementSuggestion): TransactionListItem {
  const activityScope = suggestion.activityScope ?? item.activityScope;
  return {
    ...item,
    category: suggestion.category ?? item.category,
    activityScope,
    vatTreatment: activityScope === "personal" ? null : (suggestion.vatTreatment ?? item.vatTreatment),
    withholdingPercent: activityScope === "personal" ? null : item.amountMinor > 0 ? (suggestion.withholdingPercent ?? item.withholdingPercent) : null,
  };
}

/** The demo's list: the app's pills, proposals and rows, worked in the page since the demo has no server. Nothing is saved. */
export function DemoTransactionBrowser({
  items: initialItems,
  suggestions: initialSuggestions = {},
  locale,
}: {
  items: TransactionListItem[];
  suggestions?: Record<string, MovementSuggestion>;
  locale: UiLocale;
}) {
  const [filter, setFilter] = useState<TransactionFilterId>("all");
  const [items, setItems] = useState(initialItems);
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const t = transactionViewText[locale];
  const s = suggestionsText[locale];
  const pending = Object.keys(suggestions).length;

  function accept(ids: readonly string[]) {
    setItems((current) => current.map((item) => (ids.includes(item.id) && suggestions[item.id] ? applySuggestion(item, suggestions[item.id]) : item)));
    setSuggestions((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))));
  }

  const shown = items.filter(keep[filter]).map((item) =>
    suggestions[item.id]
      ? {
          ...item,
          suggestion: (
            <SuggestionLine
              suggestion={suggestions[item.id]}
              locale={locale}
              accept={
                <Button type="button" onClick={() => accept([item.id])} className={`${green} min-h-8! px-3! py-1! text-xs!`}>
                  {s.accept}
                </Button>
              }
            />
          ),
        }
      : item,
  );
  return (
    <div className="space-y-4">
      {pending > 0 ? (
        <SuggestionsBanner
          count={pending}
          locale={locale}
          note={<p className="mt-1 text-xs text-muted">{s.acceptedDemo}</p>}
          action={
            <Button type="button" onClick={() => accept(Object.keys(suggestions))} className={`${green} w-full sm:w-auto`}>
              {s.acceptAll(pending)}
            </Button>
          }
        />
      ) : null}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
        {transactionFilterIds.map((id) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={pillClassName(filter === id)}>
            {t.filters[id]}
            <PillCount count={items.filter(keep[id]).length} active={filter === id} />
          </button>
        ))}
      </div>
      {shown.length > 0 ? <TransactionList items={shown} locale={locale} /> : <p className="rounded-card border border-line bg-surface p-5 text-sm text-muted">{t.noneInFilter}</p>}
    </div>
  );
}
