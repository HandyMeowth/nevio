import type { ReactNode } from "react";
import {
  ArrowDownLeft,
  Banknote,
  Briefcase,
  Car,
  CircleHelp,
  HeartPulse,
  Home,
  Landmark,
  Pencil,
  Receipt,
  Repeat,
  ShieldCheck,
  ShoppingBasket,
  Stethoscope,
  Undo2,
  Utensils,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { transactionsText } from "@/lib/i18n/transactions";
import { transactionViewText } from "@/lib/i18n/transaction-view";

export type TransactionListItem = {
  id: string;
  bookingDate: string;
  description: string;
  category: string;
  activityScope: "unreviewed" | "business" | "personal";
  vatTreatment: string | null;
  withholdingPercent: number | null;
  amountMinor: number;
  currency: string;
  /** Under the description: the account, a link to the documents. */
  meta?: ReactNode;
  /** What NEVIO proposes for the movement, shown under it until accepted. */
  suggestion?: ReactNode;
  /** The editors of the signed-in list. The demo has none. */
  actions?: ReactNode;
};

const icons: Record<string, { icon: LucideIcon; tone: string }> = {
  salary: { icon: Banknote, tone: "bg-sage-soft text-sage-ink" },
  client_receipt: { icon: ArrowDownLeft, tone: "bg-sage-soft text-sage-ink" },
  other_income: { icon: ArrowDownLeft, tone: "bg-sage-soft text-sage-ink" },
  rent: { icon: Home, tone: "bg-brand-soft text-brand-action" },
  energy: { icon: Zap, tone: "bg-brand-soft text-brand-action" },
  telecom_software: { icon: Wifi, tone: "bg-brand-soft text-brand-action" },
  transport: { icon: Car, tone: "bg-brand-soft text-brand-action" },
  meals: { icon: Utensils, tone: "bg-brand-soft text-brand-action" },
  groceries: { icon: ShoppingBasket, tone: "bg-brand-soft text-brand-action" },
  insurance: { icon: ShieldCheck, tone: "bg-brand-soft text-brand-action" },
  bank_fees: { icon: Landmark, tone: "bg-brand-soft text-brand-action" },
  healthcare: { icon: Stethoscope, tone: "bg-brand-soft text-brand-action" },
  professional_services: { icon: Briefcase, tone: "bg-brand-soft text-brand-action" },
  other_expense: { icon: Receipt, tone: "bg-brand-soft text-brand-action" },
  own_account_transfer: { icon: Repeat, tone: "bg-paper text-muted" },
  tax_payment: { icon: Landmark, tone: "bg-coral-soft text-coral-ink" },
  social_contribution: { icon: HeartPulse, tone: "bg-coral-soft text-coral-ink" },
  refund: { icon: Undo2, tone: "bg-sage-soft text-sage-ink" },
  loan: { icon: Banknote, tone: "bg-paper text-muted" },
};

/** A movement asks for a look when it has no label, no business or personal answer, or a business one without VAT details. */
export function needsReview(item: Pick<TransactionListItem, "category" | "activityScope" | "vatTreatment">): boolean {
  return item.category === "uncategorized" || item.activityScope === "unreviewed" || (item.activityScope === "business" && item.vatTreatment === null);
}

/** The movements as a list of rows, the same in the app and the demo. */
export function TransactionList({ items, locale }: { items: readonly TransactionListItem[]; locale: UiLocale }) {
  const all = transactionsText[locale];
  const v = transactionViewText[locale];
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-card">
      {items.map((item) => {
        const { icon: Icon, tone } = icons[item.category] ?? { icon: CircleHelp, tone: "bg-coral-soft text-coral-ink" };
        const review = needsReview(item);
        return (
          <li key={item.id} className={`relative flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-start sm:gap-4 ${review ? "bg-coral-soft/30" : ""}`}>
            {review ? <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-coral" /> : null}
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-control ${tone}`}>
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium text-navy">{item.description}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                  <span>{formatDate(item.bookingDate, locale)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{all.categories[item.category] ?? item.category}</span>
                  <span
                    className={`rounded-pill px-2 py-0.5 font-semibold ${
                      item.activityScope === "business" ? "bg-brand-soft text-brand-action" : item.activityScope === "personal" ? "bg-paper text-muted ring-1 ring-line" : "bg-coral-soft text-coral-ink"
                    }`}
                  >
                    {all.scopes[item.activityScope]}
                  </span>
                  {item.vatTreatment && item.vatTreatment !== "no_vat" ? (
                    <span className="rounded-pill bg-paper px-2 py-0.5 font-semibold text-navy ring-1 ring-line">{all.vat[item.vatTreatment as keyof typeof all.vat]}</span>
                  ) : null}
                  {item.withholdingPercent ? <span className="rounded-pill bg-paper px-2 py-0.5 font-semibold text-navy ring-1 ring-line">IRPF −{item.withholdingPercent}%</span> : null}
                  {review && item.activityScope !== "unreviewed" ? <span className="rounded-pill bg-coral px-2 py-0.5 font-semibold text-white">{v.toCheck}</span> : null}
                </p>
                {item.meta ? <div className="mt-1 text-xs">{item.meta}</div> : null}
                {item.suggestion}
              </div>
              <p className={`shrink-0 text-right text-base font-semibold tabular-nums ${item.amountMinor < 0 ? "text-coral-ink" : "text-sage-ink"}`}>
                {item.amountMinor > 0 ? "+" : ""}
                {formatMoney(item.amountMinor, item.currency, locale)}
              </p>
            </div>
            {/* Open only when there is something to fill in by hand: a proposal is accepted in one click, and "Edit" stays one click away. */}
            {item.actions ? (
              <details open={review && !item.suggestion} className="group sm:w-auto sm:shrink-0">
                <summary className="ml-13 inline-flex cursor-pointer list-none items-center gap-1 rounded-pill bg-surface px-3 py-1.5 text-xs font-semibold text-brand-action ring-1 ring-line hover:bg-brand-soft sm:ml-0 [&::-webkit-details-marker]:hidden">
                  <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                  {v.edit}
                </summary>
                <div className="mt-3 grid gap-3 rounded-control bg-paper p-3 sm:w-80 [&_button]:min-h-9 [&_button]:py-1.5 [&_button]:text-sm">{item.actions}</div>
              </details>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
