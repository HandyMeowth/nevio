import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { DeductionChecks } from "@/features/taxes/deduction-checks";
import { checksText } from "@/lib/i18n/checks";
import type { UiLocale } from "@/lib/i18n/locale";

/** What to look at before deducting the VAT of the quarter. It shows counts and the rule, never a new figure. */
export function DeductionChecksCard({ checks, period, quarter, locale }: { checks: DeductionChecks; period: { from: string; to: string }; quarter: number; locale: UiLocale }) {
  const t = checksText[locale];
  const movements = `/transactions?scope=business&from=${period.from}&to=${period.to}`;
  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-navy">{t.title(quarter)}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.intro(checks.expenses)}</p>
      </div>
      <ul className="space-y-3 text-sm leading-6 text-ink">
        <li>
          <p className="font-semibold text-navy">{t.invoiceTitle(checks.withoutDocument)}</p>
          <p>{t.invoiceBody}</p>
        </li>
        <li>
          <p className="font-semibold text-navy">{t.carTitle(checks.transport)}</p>
          <p>{t.carBody(checks.carPercent)}</p>
        </li>
        <li>
          <p className="font-semibold text-navy">{t.giftsTitle}</p>
          <p>{t.giftsBody}</p>
        </li>
      </ul>
      <p className="text-sm leading-6 text-muted">{t.note}</p>
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link href={movements} className="text-brand-action underline decoration-line underline-offset-4">
          {t.seeMovements}
        </Link>
        <Link href="/documents" className="text-brand-action underline decoration-line underline-offset-4">
          {t.addDocuments}
        </Link>
        <a href={checks.sourceUrl} rel="noopener noreferrer" className="text-brand-action underline decoration-line underline-offset-4">
          {t.source}
        </a>
      </p>
    </Card>
  );
}
