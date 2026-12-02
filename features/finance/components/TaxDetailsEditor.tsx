"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  deriveInvoiceAmounts,
  vatTreatmentLabel,
  vatTreatments,
  withholdingPercents,
  type VatTreatment,
} from "@/features/finance/invoice-amounts";
import { formatMinor } from "@/features/finance/money";
import { updateTaxDetailsAction, type CategoryState } from "@/features/finance/services/actions";

const idle: CategoryState = { status: "idle", message: "" };

function withholdingLabel(percent: number): string {
  return percent === 0 ? "No withholding" : `Withholding ${percent}%`;
}

/** VAT and client withholding of one business movement. The user states both. Nothing is guessed. */
export function TaxDetailsEditor({
  transactionId,
  amountMinor,
  currency,
  vatTreatment,
  withholdingPercent,
}: {
  transactionId: string;
  amountMinor: number;
  currency: string;
  vatTreatment: VatTreatment | null;
  withholdingPercent: number | null;
}) {
  const [state, action, pending] = useActionState(updateTaxDetailsAction, idle);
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
      <Select id={`vat-${transactionId}`} name="vatTreatment" aria-label="VAT of this movement" defaultValue={vatTreatment ?? ""}>
        <option value="">Choose the VAT</option>
        {vatTreatments.map((treatment) => (
          <option key={treatment} value={treatment}>
            {vatTreatmentLabel(treatment)}
          </option>
        ))}
      </Select>
      {inflow ? (
        <Select
          id={`withholding-${transactionId}`}
          name="withholdingPercent"
          aria-label="Income tax withheld by the client"
          defaultValue={withholdingPercent === null ? "" : String(withholdingPercent)}
        >
          <option value="">Choose the withholding</option>
          {withholdingPercents.map((percent) => (
            <option key={percent} value={percent}>
              {withholdingLabel(percent)}
            </option>
          ))}
        </Select>
      ) : null}
      {amounts ? (
        <p className="text-xs leading-5 text-ink">
          Base {formatMinor(amounts.baseMinor, currency)} · VAT {formatMinor(amounts.vatMinor, currency)}
          {inflow ? ` · Withheld ${formatMinor(amounts.withholdingMinor, currency)}` : ""}
        </p>
      ) : (
        <p className="text-xs leading-5 text-muted">Not stated yet. This movement counts for no VAT total.</p>
      )}
      {state.message ? (
        <p className={`text-xs leading-5 ${state.status === "error" ? "text-danger" : "text-sage-ink"}`} role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full bg-sage text-white hover:bg-sage-ink" disabled={pending}>
        {pending ? "Saving…" : "Save VAT details"}
      </Button>
    </form>
  );
}
