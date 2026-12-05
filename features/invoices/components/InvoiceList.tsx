import type { ReactNode } from "react";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { invoiceViewText } from "@/lib/i18n/invoice-view";
import type { UiLocale } from "@/lib/i18n/locale";

export type InvoiceListItem = {
  id: string;
  number: string;
  issueDate: string;
  client: string;
  /** With VAT. */
  totalMinor: number;
  /** With VAT, less the withholding: what the client pays. */
  payableMinor: number;
  status: { kind: "paid"; on: string } | { kind: "pending" } | { kind: "rectifying" };
  actions?: ReactNode;
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function daysBetween(from: string, to: string): number {
  const day = (value: string) => Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
  return Math.round((day(to) - day(from)) / 86_400_000);
}

const avatarTones = ["bg-brand-soft text-brand-action", "bg-sage-soft text-sage-ink", "bg-coral-soft text-coral-ink"];

/** The issued invoices as rows with a status badge, the same in the app and the demo. */
export function InvoiceList({ items, locale, today }: { items: readonly InvoiceListItem[]; locale: UiLocale; today: string }) {
  const v = invoiceViewText[locale];
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-card">
      {items.map((item) => {
        const tone = avatarTones[[...item.client].reduce((sum, char) => sum + char.charCodeAt(0), 0) % avatarTones.length];
        return (
          <li key={item.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold ${tone}`}>{initials(item.client) || "·"}</span>
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-navy">{item.client}</p>
                <p className="mt-0.5 text-xs text-muted">
                  <span className="font-medium tabular-nums text-ink">{item.number}</span> · {formatDate(item.issueDate, locale)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-base font-semibold tabular-nums text-navy">{money(item.payableMinor)}</p>
                {item.totalMinor !== item.payableMinor ? <p className="text-xs text-muted tabular-nums">{v.totalWithVat(money(item.totalMinor))}</p> : null}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-14 sm:w-64 sm:shrink-0 sm:justify-end sm:pl-0">
              {item.status.kind === "paid" ? (
                <span className="rounded-pill bg-sage-soft px-2.5 py-1 text-xs font-semibold text-sage-ink">
                  {v.paid} · {formatDate(item.status.on, locale)}
                </span>
              ) : item.status.kind === "pending" ? (
                <span className="rounded-pill bg-coral-soft px-2.5 py-1 text-xs font-semibold text-coral-ink">
                  {v.pending} · {v.daysOpen(daysBetween(item.issueDate, today))}
                </span>
              ) : (
                <span className="rounded-pill bg-paper px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-line">{v.rectifying}</span>
              )}
              {item.actions}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
