"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { annualIrpfOverview, type AnnualOverviewInput } from "@/features/taxes/annual-overview";
import { translateLine } from "@/lib/i18n/assumptions";
import { formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";
import { taxesText } from "@/lib/i18n/taxes";

const fiscalYear = 2026;

export function RentaCard({
  locale,
  rows,
  issued,
  situation,
  loadError,
}: {
  locale: string;
  rows: AnnualOverviewInput["rows"];
  issued: AnnualOverviewInput["issued"];
  situation: AnnualOverviewInput["situation"];
  loadError: string | null;
}) {
  const language = uiLocale(locale);
  const text = taxesText[language].renta;
  const [simplified, setSimplified] = useState(true);
  const overview = loadError
    ? null
    : annualIrpfOverview({
        rows,
        issued,
        situation,
        instalmentsMinor: 0,
        simplifiedModality: simplified,
        fiscalYear,
      });

  return (
    <Card className="p-5">
      <h2 className="text-2xl font-semibold text-navy">{text.title}</h2>
      {loadError ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {translateMessage(loadError, language)}
        </p>
      ) : null}
      {overview ? (
        <>
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-navy">{text.simplified}</legend>
            <div className="mt-2 flex gap-2">
              <Choice pressed={!simplified} onClick={() => setSimplified(false)}>
                {text.no}
              </Choice>
              <Choice pressed={simplified} onClick={() => setSimplified(true)}>
                {text.yes}
              </Choice>
            </div>
          </fieldset>
          <RentaResult overview={overview} locale={language} />
        </>
      ) : null}
    </Card>
  );
}

function RentaResult({
  overview,
  locale,
}: {
  overview: NonNullable<ReturnType<typeof annualIrpfOverview>>;
  locale: ReturnType<typeof uiLocale>;
}) {
  const text = taxesText[locale].renta;
  const message = translateMessage(overview.ok ? "" : overview.message, locale);
  if (!overview.ok) {
    return (
      <div className="mt-5">
        <p className="text-sm leading-6 text-ink" role="status">
          {message}
        </p>
        {overview.reason === "no-community" ? (
          <p className="mt-3 text-sm">
            <Link href="/settings/tax-situation" className="font-semibold text-navy underline decoration-line underline-offset-4">
              {text.setSituation}
            </Link>
          </p>
        ) : null}
      </div>
    );
  }

  const estimate = overview.estimate;
  const rows: [string, number][] = [
    [text.net, estimate.activity.netMinor],
    [text.base, estimate.baseMinor],
    [text.allowance, estimate.allowanceMinor],
    [text.stateQuota, estimate.quota.stateMinor],
    [text.communityQuota, estimate.quota.communityMinor],
  ];
  return (
    <div className="mt-5">
      <p className="text-sm font-semibold text-navy">{estimate.refund ? text.toRecover : text.toPay}</p>
      <p className={`mt-1 text-4xl font-semibold tabular-nums tracking-tight ${estimate.refund ? "text-sage-ink" : "text-navy"}`}>
        {/* The balance is negative when it is a refund; the label already says which way it goes. */}
        {formatMoney(Math.abs(estimate.balanceMinor), estimate.currency, locale)}
      </p>
      <dl className="mt-5 divide-y divide-line text-sm">
        {rows.map(([label, minor]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-ink">{label}</dt>
            <dd className="font-semibold tabular-nums text-navy">{formatMoney(minor, estimate.currency, locale)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm leading-6 text-muted">{text.instalments}</p>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold text-navy">{text.assumptions}</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
          {estimate.assumptions.map((line) => (
            <li key={line}>{translateLine(line, locale)}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex h-11 items-center justify-center rounded-control px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-ink ${
        pressed ? "bg-sage-ink text-white shadow-[0_6px_16px_rgba(4,120,87,0.35)]" : "bg-sage-soft text-sage-ink hover:brightness-95"
      }`}
    >
      {children}
    </button>
  );
}
