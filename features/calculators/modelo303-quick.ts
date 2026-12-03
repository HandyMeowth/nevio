import { parseAmount } from "@/features/finance/csv/amount";
import type { BusinessInvoiceRow } from "@/features/finance/invoice-amounts";
import { estimateModelo303, type Modelo303Estimate } from "@/features/taxes/modelo303";
import { vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";

export const quickModelo303Rates = ["rate_21", "rate_10", "rate_4"] as const;

export type QuickModelo303Rate = (typeof quickModelo303Rates)[number];

export type QuickModelo303Input = {
  quarter: string;
  /** Invoiced in the quarter without VAT, by VAT rate. */
  sales: Record<QuickModelo303Rate, string>;
  /** Business expenses of the quarter without VAT, by VAT rate. */
  purchases: Record<QuickModelo303Rate, string>;
  /** VAT credits left from earlier quarters. */
  credits: string;
  calculatedOn: string;
};

export type QuickModelo303 =
  | { ok: true; estimate: Modelo303Estimate }
  | { ok: false; reason: "empty" | "invalid" | "unavailable" };

function amount(text: string): number | null {
  if (text.trim() === "") {
    return 0;
  }
  const parsed = parseAmount(text);
  return parsed.ok && parsed.minor >= 0 ? parsed.minor : null;
}

/** The amount with VAT of a base, VAT rounded half up to the cent. */
function withVat(baseMinor: number, rate: QuickModelo303Rate): number {
  const vat = (BigInt(baseMinor) * BigInt(vatRates2026.value[rate]) + BigInt(50)) / BigInt(100);
  return baseMinor + Number(vat);
}

/**
 * Modelo 303 from typed totals. It builds one movement per VAT rate and runs the same
 * estimate as the app, so both give the same boxes.
 */
export function quickModelo303(input: QuickModelo303Input): QuickModelo303 {
  const rows: BusinessInvoiceRow[] = [];
  for (const rate of quickModelo303Rates) {
    const sold = amount(input.sales[rate]);
    const bought = amount(input.purchases[rate]);
    if (sold === null || bought === null) {
      return { ok: false, reason: "invalid" };
    }
    if (sold > 0) {
      rows.push({ amountMinor: withVat(sold, rate), currency: "EUR", vatTreatment: rate, withholdingPercent: 0 });
    }
    if (bought > 0) {
      // An expense carries no withholding.
      rows.push({ amountMinor: -withVat(bought, rate), currency: "EUR", vatTreatment: rate, withholdingPercent: null });
    }
  }
  const credits = amount(input.credits);
  if (credits === null) {
    return { ok: false, reason: "invalid" };
  }
  if (rows.length === 0) {
    return { ok: false, reason: "empty" };
  }
  const result = estimateModelo303({
    year: 2026,
    quarter: Number(input.quarter),
    rows,
    earlierCreditsMinor: credits,
    calculatedOn: input.calculatedOn,
  });
  return result.ok ? { ok: true, estimate: result.estimate } : { ok: false, reason: "unavailable" };
}
