import Link from "next/link";
import { PiggyBank } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { possibleSavingsMinor, type Opportunity } from "@/features/savings/opportunities";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { savingsText } from "@/lib/i18n/savings";

/**
 * The overview's "pay less" card: the possible saving of the year and its largest items, one button
 * to the Savings screen. Hidden when there is nothing left to use. The same card in the app and the demo.
 * `regionalMinor` is what the community's list of credits works out: it is in the total, its lines are on the Savings screen.
 */
export function SavingsGlance({ locale, opportunities, regionalMinor = 0, href }: { locale: UiLocale; opportunities: readonly Opportunity[]; regionalMinor?: number; href: string }) {
  const t = savingsText[locale];
  const open = opportunities.filter((item) => item.status !== "applied");
  if (open.length === 0 && regionalMinor === 0) {
    return null;
  }
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const total = possibleSavingsMinor(opportunities) + regionalMinor;
  const top = [...open].sort((a, b) => (b.savingMinor ?? -1) - (a.savingMinor ?? -1)).slice(0, 3);
  const rest = open.length - top.length;
  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-navy">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage-soft text-sage-ink">
              <PiggyBank aria-hidden="true" strokeWidth={2.25} className="h-4 w-4" />
            </span>
            {t.title}
          </h2>
          {total > 0 ? (
            <p className="mt-3">
              <span className="block text-sm text-muted">{t.totalLabel}</span>
              <span className="text-3xl font-bold tracking-tight tabular-nums text-sage-ink">{money(total)}</span>
            </p>
          ) : null}
        </div>
        <Link href={href} className={buttonClassName("primary", "bg-[#16a34a]! text-white! hover:bg-[#15803d]! shrink-0")}>
          {t.glanceCta}
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {top.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-sm">
            <span className="text-ink">{t.items[item.id].title}</span>
            <span className="shrink-0 tabular-nums font-semibold text-navy">
              {item.savingMinor !== null ? `${money(item.savingMinor)} ${t.perYear}` : t.status[item.status]}
            </span>
          </li>
        ))}
      </ul>
      {rest > 0 ? <p className="mt-1 text-xs text-muted">{t.glanceOthers(rest)}</p> : null}
    </Card>
  );
}
