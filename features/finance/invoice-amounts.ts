import { professionalWithholding2026, vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";

export const vatTreatments = ["rate_21", "rate_10", "rate_4", "no_vat"] as const;

export type VatTreatment = (typeof vatTreatments)[number];

/**
 * A bank movement can also be a purchase under the reverse charge (inversión del sujeto pasivo):
 * a service from a supplier in another EU country, or from outside the EU, invoiced without VAT.
 * The buyer self-assesses the VAT and deducts it in the same return. Never on an issued invoice.
 */
export const reverseChargeTreatments = ["reverse_eu", "reverse_non_eu"] as const;
export type ReverseChargeTreatment = (typeof reverseChargeTreatments)[number];
export const movementVatTreatments = [...vatTreatments, ...reverseChargeTreatments] as const;
export type MovementVatTreatment = (typeof movementVatTreatments)[number];

export function isMovementVatTreatment(value: string): value is MovementVatTreatment {
  return (movementVatTreatments as readonly string[]).includes(value);
}

export function isReverseCharge(value: string | null): value is ReverseChargeTreatment {
  return value !== null && (reverseChargeTreatments as readonly string[]).includes(value);
}

/** The rate self-assessed under the reverse charge: the general rate, as for the services NEVIO's users buy. */
export const reverseChargeRate = "rate_21" as const;

export const withholdingPercents = professionalWithholding2026.value.allowedPercents;

export function isVatTreatment(value: string): value is VatTreatment {
  return (vatTreatments as readonly string[]).includes(value);
}

export function isWithholdingPercent(value: number): boolean {
  return withholdingPercents.includes(value);
}

export function vatTreatmentLabel(treatment: VatTreatment): string {
  if (treatment === "no_vat") {
    return "No VAT";
  }
  return `VAT ${vatRates2026.value[treatment]}%`;
}

export type InvoiceAmounts = {
  direction: "inflow" | "outflow";
  /** Amount without VAT, positive. */
  baseMinor: number;
  /** VAT charged on an inflow, VAT paid on an outflow, positive. */
  vatMinor: number;
  /** Income tax withheld by the client, positive. Always zero on an outflow. */
  withholdingMinor: number;
  /** Reverse charge only: the VAT the buyer self-assesses and deducts. Zero otherwise. */
  selfAssessedVatMinor: number;
};

// BigInt() calls, not literals: the project compiles to a target without BigInt literals.
const zero = BigInt(0);
const two = BigInt(2);
const hundred = BigInt(100);

/** Round numerator / denominator half up. Both are non-negative BigInt values. */
function divideHalfUp(numerator: bigint, denominator: bigint): bigint {
  return (numerator * two + denominator) / (denominator * two);
}

/**
 * Splits a bank amount into base, VAT and withholding from what the user stated.
 * Inflow: received = base + VAT - withholding, so base = received x 100 / (100 + VAT% - withholding%).
 * Outflow: paid = base + VAT, so base = paid x 100 / (100 + VAT%).
 * The base is rounded to the cent, half up. VAT takes the remainder so the parts add up to the bank amount.
 * Returns null when a detail is missing or not allowed. Nothing is guessed.
 */
export function deriveInvoiceAmounts(input: {
  amountMinor: number;
  vatTreatment: MovementVatTreatment | null;
  withholdingPercent: number | null;
}): InvoiceAmounts | null {
  const { amountMinor, vatTreatment, withholdingPercent } = input;
  if (!Number.isSafeInteger(amountMinor) || amountMinor === 0 || vatTreatment === null) {
    return null;
  }
  if (isReverseCharge(vatTreatment)) {
    // A payment only: the bank amount is the base, no VAT was paid, the buyer self-assesses it.
    if (amountMinor > 0 || withholdingPercent !== null) {
      return null;
    }
    const base = BigInt(-amountMinor);
    const selfAssessed = divideHalfUp(base * BigInt(vatRates2026.value[reverseChargeRate]), hundred);
    return { direction: "outflow", baseMinor: Number(base), vatMinor: 0, withholdingMinor: 0, selfAssessedVatMinor: Number(selfAssessed) };
  }
  if (!isVatTreatment(vatTreatment)) {
    return null;
  }
  const vatPercent = BigInt(vatRates2026.value[vatTreatment]);

  if (amountMinor < 0) {
    if (withholdingPercent !== null) {
      return null;
    }
    const paid = BigInt(-amountMinor);
    const base = divideHalfUp(paid * hundred, hundred + vatPercent);
    return { direction: "outflow", baseMinor: Number(base), vatMinor: Number(paid - base), withholdingMinor: 0, selfAssessedVatMinor: 0 };
  }

  if (withholdingPercent === null || !isWithholdingPercent(withholdingPercent)) {
    return null;
  }
  const received = BigInt(amountMinor);
  const withholdingRate = BigInt(withholdingPercent);
  const base = divideHalfUp(received * hundred, hundred + vatPercent - withholdingRate);
  const withholding = divideHalfUp(base * withholdingRate, hundred);
  const vat = received - base + withholding;
  if (vat < zero) {
    return null;
  }
  return { direction: "inflow", baseMinor: Number(base), vatMinor: Number(vat), withholdingMinor: Number(withholding), selfAssessedVatMinor: 0 };
}

export type BusinessInvoiceRow = {
  amountMinor: number;
  currency: string;
  vatTreatment: MovementVatTreatment | null;
  withholdingPercent: number | null;
};

export type BusinessInvoiceSummary = {
  /** Business movements with every detail stated, in EUR. */
  completeMovements: number;
  /** Business movements with a missing detail. They count for nothing below. */
  incompleteMovements: number;
  /** Business movements in another currency. They count for nothing below. */
  otherCurrencyMovements: number;
  inflowBaseMinor: number;
  vatChargedMinor: number;
  withholdingMinor: number;
  outflowBaseMinor: number;
  vatPaidMinor: number;
};

export function summarizeBusinessInvoices(rows: readonly BusinessInvoiceRow[]): BusinessInvoiceSummary | null {
  const summary: BusinessInvoiceSummary = {
    completeMovements: 0,
    incompleteMovements: 0,
    otherCurrencyMovements: 0,
    inflowBaseMinor: 0,
    vatChargedMinor: 0,
    withholdingMinor: 0,
    outflowBaseMinor: 0,
    vatPaidMinor: 0,
  };
  for (const row of rows) {
    if (row.currency !== "EUR") {
      summary.otherCurrencyMovements += 1;
      continue;
    }
    const amounts = deriveInvoiceAmounts(row);
    if (!amounts) {
      summary.incompleteMovements += 1;
      continue;
    }
    summary.completeMovements += 1;
    if (amounts.direction === "inflow") {
      summary.inflowBaseMinor += amounts.baseMinor;
      summary.vatChargedMinor += amounts.vatMinor;
      summary.withholdingMinor += amounts.withholdingMinor;
    } else {
      summary.outflowBaseMinor += amounts.baseMinor;
      summary.vatPaidMinor += amounts.vatMinor;
    }
  }
  const totals = [summary.inflowBaseMinor, summary.vatChargedMinor, summary.withholdingMinor, summary.outflowBaseMinor, summary.vatPaidMinor];
  return totals.every((value) => Number.isSafeInteger(value)) ? summary : null;
}
