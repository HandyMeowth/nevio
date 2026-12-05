"use client";

import { useState } from "react";
import { TransactionList, type TransactionListItem } from "@/features/finance/components/TransactionList";
import { PillCount, pillClassName, transactionFilterIds } from "@/features/finance/components/TransactionFilterPills";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionViewText, type TransactionFilterId } from "@/lib/i18n/transaction-view";

const keep: Record<TransactionFilterId, (item: TransactionListItem) => boolean> = {
  all: () => true,
  unreviewed: (item) => item.activityScope === "unreviewed",
  uncategorized: (item) => item.category === "uncategorized",
  missingVat: (item) => item.activityScope === "business" && item.vatTreatment === null,
  business: (item) => item.activityScope === "business",
  personal: (item) => item.activityScope === "personal",
};

/** The demo's list: the app's pills and rows, filtered in the page since the demo has no server query. */
export function DemoTransactionBrowser({ items, locale }: { items: TransactionListItem[]; locale: UiLocale }) {
  const [filter, setFilter] = useState<TransactionFilterId>("all");
  const t = transactionViewText[locale];
  const shown = items.filter(keep[filter]);
  return (
    <div className="space-y-4">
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
