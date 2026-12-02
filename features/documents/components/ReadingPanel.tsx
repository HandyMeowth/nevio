"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { documentReadingDailyLimit } from "@/features/documents/reading";
import {
  applyReadingAction,
  readDocumentAction,
  setReadingConsentAction,
  type ReadingConsentState,
  type ReadingState,
} from "@/features/documents/services/actions";
import { formatDate, formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { readingText } from "@/lib/i18n/reading";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: ReadingState = { status: "idle" };
const consentIdle: ReadingConsentState = { status: "idle" };

export function ReadingConsentForm({ locale, consent, label, variant }: { locale: string; consent: boolean; label: string; variant: "primary" | "secondary" }) {
  const t = readingText[uiLocale(locale)];
  const [state, formAction, pending] = useActionState(setReadingConsentAction, consentIdle);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="consent" value={consent ? "yes" : "no"} />
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.consentFailed}
        </p>
      ) : null}
      <Button type="submit" variant={variant} disabled={pending}>
        {pending ? t.saving : label}
      </Button>
    </form>
  );
}

export function ReadingPanel({ locale, documentId, consent }: { locale: string; documentId: string; consent: boolean }) {
  const language = uiLocale(locale);
  const t = readingText[language];
  const vatLabels = transactionsText[language].vat;
  const withholdingLabel = transactionsText[language].editors.withholding;
  const [asking, setAsking] = useState(false);
  const [state, readAction, reading] = useActionState(readDocumentAction, idle);
  const [applyState, applyAction, applying] = useActionState(applyReadingAction, idle);

  if (!consent) {
    if (!asking) {
      return (
        <Button type="button" variant="secondary" onClick={() => setAsking(true)}>
          {t.read}
        </Button>
      );
    }
    return (
      <div className="max-w-2xl space-y-3 rounded-card border border-line bg-brand-soft/40 p-4">
        <h3 className="text-base font-semibold text-navy">{t.consentTitle}</h3>
        <p className="text-sm leading-6 text-ink">{t.consentIntro}</p>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
          {t.consentPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <ReadingConsentForm locale={locale} consent label={t.agree} variant="primary" />
          <Button type="button" variant="secondary" onClick={() => setAsking(false)}>
            {t.notNow}
          </Button>
        </div>
      </div>
    );
  }

  const money = (minor: number | null) => (minor === null ? t.notPrinted : formatMoney(minor, "EUR", language));
  const percent = (value: number | null) => (value === null ? "" : ` (${value} %)`);
  const result = state.status === "read" ? state : null;
  const usable = result !== null && (result.reading.kind === "invoice" || result.reading.kind === "receipt");

  return (
    <div className="max-w-2xl space-y-3">
      <form action={readAction} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="documentId" value={documentId} />
        <Button type="submit" variant={result ? "secondary" : "primary"} disabled={reading}>
          {reading ? t.reading : result ? t.readAgain : t.read}
        </Button>
        {result ? <p className="text-sm text-muted">{t.remaining(result.remaining, documentReadingDailyLimit)}</p> : null}
      </form>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.errors[state.code]}
        </p>
      ) : null}

      {result ? (
        <div className="space-y-3 rounded-card border border-line bg-surface p-4" role="status">
          <h3 className="text-base font-semibold text-navy">
            {t.resultTitle}: {t.kinds[result.reading.kind]}
          </h3>
          {usable ? (
            <>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1 text-sm leading-6">
                <dt className="text-muted">{t.labels.date}</dt>
                <dd className="text-ink">{result.reading.issueDate ? formatDate(result.reading.issueDate, language) : t.notPrinted}</dd>
                <dt className="text-muted">{t.labels.base}</dt>
                <dd className="text-ink">{money(result.reading.baseMinor)}</dd>
                <dt className="text-muted">{t.labels.vat}</dt>
                <dd className="text-ink">
                  {money(result.reading.vatMinor)}
                  {percent(result.reading.vatPercent)}
                </dd>
                <dt className="text-muted">{t.labels.withholding}</dt>
                <dd className="text-ink">
                  {money(result.reading.withholdingMinor)}
                  {percent(result.reading.withholdingPercent)}
                </dd>
                <dt className="text-muted">{t.labels.total}</dt>
                <dd className="text-ink">{money(result.reading.totalMinor)}</dd>
                <dt className="text-muted">{t.labels.payable}</dt>
                <dd className="text-ink">{money(result.reading.payableMinor)}</dd>
              </dl>
              {result.reading.severalVatRates ? <p className="text-sm leading-6 text-coral-ink">{t.severalRates}</p> : null}
              {result.proposal.amountCheck === "match" ? <p className="text-sm leading-6 text-sage-ink">{t.checkMatch}</p> : null}
              {result.proposal.amountCheck === "differs" ? <p className="text-sm leading-6 text-coral-ink">{t.checkDiffers}</p> : null}
              <p className="text-sm leading-6 text-muted">{t.resultNote}</p>

              <form action={applyAction} className="space-y-3 border-t border-line pt-3">
                <input type="hidden" name="documentId" value={documentId} />
                <h4 className="text-sm font-semibold text-navy">{t.applyTitle}</h4>
                <div className="flex flex-wrap gap-3">
                  <Select name="vatTreatment" defaultValue={result.proposal.vatTreatment ?? ""} required aria-label={t.vatChoice} className="w-44">
                    <option value="" disabled>
                      {t.chooseVat}
                    </option>
                    {(["rate_21", "rate_10", "rate_4", "no_vat"] as const).map((value) => (
                      <option key={value} value={value}>
                        {vatLabels[value]}
                      </option>
                    ))}
                  </Select>
                  {result.inflow ? (
                    <Select
                      name="withholdingPercent"
                      defaultValue={result.proposal.withholdingPercent === null ? "" : String(result.proposal.withholdingPercent)}
                      required
                      aria-label={t.withholdingChoice}
                      className="w-52"
                    >
                      <option value="" disabled>
                        {t.chooseWithholding}
                      </option>
                      {[0, 7, 15].map((value) => (
                        <option key={value} value={value}>
                          {withholdingLabel(value)}
                        </option>
                      ))}
                    </Select>
                  ) : null}
                </div>
                {applyState.status === "error" ? (
                  <p className="text-sm text-danger" role="alert">
                    {t.errors[applyState.code]}
                  </p>
                ) : null}
                {applyState.status === "applied" ? (
                  <p className="text-sm text-sage-ink" role="status">
                    {t.applied}
                  </p>
                ) : null}
                <Button type="submit" disabled={applying}>
                  {applying ? t.saving : t.apply}
                </Button>
              </form>
            </>
          ) : (
            <p className="text-sm leading-6 text-muted">{t.nothingToApply}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
