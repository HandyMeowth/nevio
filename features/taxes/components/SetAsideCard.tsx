import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { overviewText } from "@/lib/i18n/overview";
import type { SetAsideEstimate } from "@/features/taxes/set-aside";

export function SetAsideCard({
  estimate,
  message,
  locale,
}: {
  estimate: SetAsideEstimate | null;
  message: string | null;
  locale: string;
}) {
  if (!estimate && !message) {
    return null;
  }
  const language = uiLocale(locale);
  const t = overviewText[language].setAside;
  const money = (minor: number) => formatMoney(minor, "EUR", language);
  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-muted">{t.estimate}</p>
      <h2 className="mt-1 text-2xl font-semibold text-navy">{t.title}</h2>
      {message ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {translateMessage(message, language)}
        </p>
      ) : null}
      {estimate ? (
        <>
          <p className="mt-2 text-4xl font-extrabold tracking-tight text-navy tabular-nums">{money(estimate.totalMinor)}</p>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink">
            <li className="flex justify-between gap-4">
              <span>
                {t.vat(
                  estimate.period.quarter,
                  formatDate(estimate.period.quarterFrom, language),
                  formatDate(estimate.period.quarterTo, language),
                  money(estimate.detail.vatChargedMinor),
                  money(estimate.detail.vatPaidMinor),
                )}
              </span>
              <span className="font-semibold text-navy tabular-nums">{money(estimate.vatMinor)}</span>
            </li>
            <li className="flex justify-between gap-4">
              <span>
                {t.incomeTax(
                  estimate.incomeTaxPercent,
                  money(estimate.detail.incomeMinor),
                  money(estimate.detail.expensesMinor),
                  money(estimate.detail.withholdingsMinor),
                )}
              </span>
              <span className="font-semibold text-navy tabular-nums">{money(estimate.incomeTaxMinor)}</span>
            </li>
          </ul>
          <p className="mt-4 text-sm leading-6 text-ink">
            {t.note} {t.leftOut} <span className="font-semibold tabular-nums">{estimate.missingDetails}</span>.{" "}
            <Link href="/taxes" className="font-semibold text-navy underline decoration-line underline-offset-4">
              {t.link}
            </Link>
          </p>
        </>
      ) : null}
    </Card>
  );
}
