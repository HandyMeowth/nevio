"use client";

import { useActionState, useMemo, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  deriveInvoiceAmounts,
  movementVatTreatments,
  vatTreatments,
  withholdingPercents,
  type MovementVatTreatment,
} from "@/features/finance/invoice-amounts";
import { updateTaxDetailsAction, type CategoryState } from "@/features/finance/services/actions";
import { formatMoney } from "@/lib/i18n/format";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { transactionsText } from "@/lib/i18n/transactions";

const idle: CategoryState = { status: "idle", message: "" };

/** VAT and client withholding of one business movement. The user states both. Nothing is guessed. */
export function TaxDetailsEditor({
  transactionId,
  amountMinor,
  currency,
  vatTreatment,
  withholdingPercent,
  locale,
}: {
  transactionId: string;
  amountMinor: number;
  currency: string;
  vatTreatment: MovementVatTreatment | null;
  withholdingPercent: number | null;
  locale: string;
}) {
  const language = uiLocale(locale);
  const text = transactionsText[language];
  const t = text.editors;
  const money = (minor: number) => formatMoney(minor, currency, language);
  const [rawState, action, pending] = useActionState(updateTaxDetailsAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [, startTransition] = useTransition();
  const inflow = amountMinor > 0;
  const amounts = deriveInvoiceAmounts({ amountMinor, vatTreatment, withholdingPercent });

  // Called by hand so the chosen values stay put. A form action resets the form when it finishes.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 min-w-44 space-y-2 border-t border-line pt-3">
      <input type="hidden" name="transactionId" value={transactionId} />
      <Select id={`vat-${transactionId}`} name="vatTreatment" aria-label={t.vatAria} defaultValue={vatTreatment ?? ""}>
        <option value="">{t.chooseVat}</option>
        {(inflow ? vatTreatments : movementVatTreatments).map((treatment) => (
          <option key={treatment} value={treatment}>
            {text.vat[treatment]}
          </option>
        ))}
      </Select>
      {inflow ? (
        <Select
          id={`withholding-${transactionId}`}
          name="withholdingPercent"
          aria-label={t.withholdingAria}
          defaultValue={withholdingPercent === null ? "" : String(withholdingPercent)}
        >
          <option value="">{t.chooseWithholding}</option>
          {withholdingPercents.map((percent) => (
            <option key={percent} value={percent}>
              {t.withholding(percent)}
            </option>
          ))}
        </Select>
      ) : null}
      {amounts ? (
        <p className="text-xs leading-5 text-ink">
          {amounts.selfAssessedVatMinor > 0
            ? t.reverseSplit(money(amounts.baseMinor), money(amounts.selfAssessedVatMinor))
            : t.split(money(amounts.baseMinor), money(amounts.vatMinor), inflow ? money(amounts.withholdingMinor) : null)}
        </p>
      ) : (
        <p className="text-xs leading-5 text-muted">{t.notStated}</p>
      )}
      {state.message ? (
        <p className={`text-xs leading-5 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? t.saving : t.saveVat}
      </Button>
    </form>
  );
}
