import { parseAmount } from "@/features/finance/csv/amount";
import { isVatTreatment, isWithholdingPercent, type VatTreatment } from "@/features/finance/invoice-amounts";
import { vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";

export const maxInvoiceLines = 50;

export type InvoiceLineInput = { description: string; quantity: string; unitPrice: string };

export type InvoiceLine = {
  description: string;
  /** Quantity in hundredths: 150 is 1.5. */
  quantityHundredths: number;
  unitMinor: number;
  amountMinor: number;
};

export type InvoiceTotals = {
  lines: InvoiceLine[];
  baseMinor: number;
  vatPercent: number;
  vatMinor: number;
  withholdingPercent: number;
  withholdingMinor: number;
  totalMinor: number;
  payableMinor: number;
};

export type InvoiceProblem = "no-lines" | "too-many-lines" | "description" | "quantity" | "price" | "vat" | "withholding" | "date" | "amount";

export type InvoiceComputation = { ok: true; totals: InvoiceTotals } | { ok: false; problem: InvoiceProblem; line?: number };

/** "1,5" or "1.5" to 150. Up to two decimals, more than zero, at most 100,000. */
export function parseQuantity(text: string): number | null {
  const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) {
    return null;
  }
  const hundredths = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return hundredths > 0 && hundredths <= 10_000_000 ? hundredths : null;
}

/** Whole-number division rounded half up. Both values are non-negative safe integers. */
function divideHalfUp(numerator: number, denominator: number): number {
  return Math.floor((numerator * 2 + denominator) / (denominator * 2));
}

/** The year an invoice can be issued in: the year the VAT rule in force covers. */
export function invoiceDateAllowed(isoDate: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(isoDate) && isoDate >= vatRates2026.validFrom && isoDate <= (vatRates2026.validTo ?? "9999-12-31") && !Number.isNaN(Date.parse(`${isoDate}T00:00:00Z`));
}

/**
 * The amounts of an invoice, by fixed rules:
 * line = quantity x unit price, rounded to the cent half up;
 * base = sum of the lines; VAT = base x rate; withholding = base x percentage, both rounded half up;
 * total = base + VAT; payable = total - withholding.
 * One VAT rate per invoice. The rate comes from the versioned rule, the choice from the user.
 */
export function computeInvoice(input: {
  lines: readonly InvoiceLineInput[];
  vatTreatment: string;
  withholdingPercent: number;
}): InvoiceComputation {
  if (input.lines.length === 0) {
    return { ok: false, problem: "no-lines" };
  }
  if (input.lines.length > maxInvoiceLines) {
    return { ok: false, problem: "too-many-lines" };
  }
  if (!isVatTreatment(input.vatTreatment)) {
    return { ok: false, problem: "vat" };
  }
  if (!isWithholdingPercent(input.withholdingPercent)) {
    return { ok: false, problem: "withholding" };
  }
  const lines: InvoiceLine[] = [];
  let baseMinor = 0;
  for (const [index, raw] of input.lines.entries()) {
    const description = raw.description.replace(/\s+/g, " ").trim();
    if (description.length < 2 || description.length > 200) {
      return { ok: false, problem: "description", line: index + 1 };
    }
    const quantityHundredths = parseQuantity(raw.quantity);
    if (quantityHundredths === null) {
      return { ok: false, problem: "quantity", line: index + 1 };
    }
    const price = parseAmount(raw.unitPrice);
    if (!price.ok || price.minor <= 0 || price.minor > 100_000_000) {
      return { ok: false, problem: "price", line: index + 1 };
    }
    const amountMinor = divideHalfUp(quantityHundredths * price.minor, 100);
    if (amountMinor <= 0) {
      return { ok: false, problem: "price", line: index + 1 };
    }
    lines.push({ description, quantityHundredths, unitMinor: price.minor, amountMinor });
    baseMinor += amountMinor;
  }
  if (!Number.isSafeInteger(baseMinor) || baseMinor > 10_000_000_000) {
    return { ok: false, problem: "amount" };
  }
  const treatment: VatTreatment = input.vatTreatment;
  const vatPercent = vatRates2026.value[treatment];
  const vatMinor = divideHalfUp(baseMinor * vatPercent, 100);
  const withholdingMinor = divideHalfUp(baseMinor * input.withholdingPercent, 100);
  const totalMinor = baseMinor + vatMinor;
  return {
    ok: true,
    totals: {
      lines,
      baseMinor,
      vatPercent,
      vatMinor,
      withholdingPercent: input.withholdingPercent,
      withholdingMinor,
      totalMinor,
      payableMinor: totalMinor - withholdingMinor,
    },
  };
}

/** "2026-0007": the series, then the number on four digits at least. */
export function invoiceNumberLabel(series: string, number: number): string {
  return `${series}-${String(number).padStart(4, "0")}`;
}

/** 150 to "1,5" or "1.5", without trailing zeros. */
export function formatQuantity(hundredths: number, decimalMark: "," | "."): string {
  const whole = Math.floor(hundredths / 100);
  const rest = hundredths % 100;
  if (rest === 0) {
    return String(whole);
  }
  return `${whole}${decimalMark}${String(rest).padStart(2, "0").replace(/0$/, "")}`;
}
