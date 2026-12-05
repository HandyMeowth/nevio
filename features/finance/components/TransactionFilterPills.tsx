import Link from "next/link";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionViewText, type TransactionFilterId } from "@/lib/i18n/transaction-view";

export const transactionFilterIds: readonly TransactionFilterId[] = ["all", "unreviewed", "uncategorized", "missingVat", "business", "personal"];

export function pillClassName(active: boolean): string {
  return `inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm font-semibold transition ${
    active ? "bg-navy text-white shadow-card" : "bg-surface text-navy ring-1 ring-line hover:bg-brand-soft"
  }`;
}

export function PillCount({ count, active }: { count: number | undefined; active: boolean }) {
  return count === undefined ? null : <span className={`rounded-pill px-1.5 text-xs tabular-nums ${active ? "bg-white/20" : "bg-paper text-muted"}`}>{count}</span>;
}

/** The quick filters above the list, as links. The demo draws the same pills as buttons. */
export function TransactionFilterPills({ active, hrefs, counts, locale }: { active: TransactionFilterId | null; hrefs: Record<TransactionFilterId, string>; counts?: Partial<Record<TransactionFilterId, number>>; locale: UiLocale }) {
  const t = transactionViewText[locale].filters;
  return (
    <nav aria-label="Filters" className="flex flex-wrap gap-2">
      {transactionFilterIds.map((id) => (
        <Link key={id} href={hrefs[id]} aria-current={active === id ? "page" : undefined} className={pillClassName(active === id)}>
          {t[id]}
          <PillCount count={counts?.[id]} active={active === id} />
        </Link>
      ))}
    </nav>
  );
}
