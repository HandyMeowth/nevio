import { parseAmount } from "@/features/finance/csv/amount";
import { isVatTreatment, isWithholdingPercent, vatTreatments, type VatTreatment } from "@/features/finance/invoice-amounts";
import { vatRates2026, vatRatesRegistry, vatRatesSubject } from "@/features/taxes/rules/es/invoice-rates";

export const maxInvoiceLines = 50;

export type InvoiceLineInput = { description: string; quantity: string; unitPrice: string; vatTreatment: string };

export type InvoiceLine = {
  description: string;
  /** Quantity in hundredths: 150 is 1.5. */
  quantityHundredths: number;
  unitMinor: number;
  amountMinor: number;
  vatTreatment: VatTreatment;
};

/** The lines of one VAT rate, added up. */
export type VatGroup = { treatment: VatTreatment; percent: number; baseMinor: number; vatMinor: number };

/** What the invoice as a whole carries: one treatment, or "mixed" when its lines differ. */
export type InvoiceVatTreatment = VatTreatment | "mixed";

export type InvoiceTotals = {
  lines: InvoiceLine[];
  baseMinor: number;
  vatTreatment: InvoiceVatTreatment;
  /** One entry per VAT rate used, in the order 21, 10, 4, none. */
  vat: VatGroup[];
  vatMinor: number;
  withholdingPercent: number;
  withholdingMinor: number;
  totalMinor: number;
  payableMinor: number;
};

/** A rectifying invoice carries differences: prices and totals can be negative. */
export type InvoiceMode = "invoice" | "rectifying";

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

/** The same rounding for a negative value: -0.005 goes to -0.01, so a full reversal mirrors the invoice to the cent. */
function divideSigned(numerator: number, denominator: number): number {
  return numerator < 0 ? -divideHalfUp(-numerator, denominator) : divideHalfUp(numerator, denominator);
}

/** An invoice can be issued on a date a reviewed VAT rule covers: 2026 and 2027 for now. */
export function invoiceDateAllowed(isoDate: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(isoDate) && !Number.isNaN(Date.parse(`${isoDate}T00:00:00Z`)) && vatRatesRegistry.applicable(vatRatesSubject, isoDate) !== null;
}

/**
 * VAT by rate: the lines of each rate are added up, then the rate is applied once to that sum
 * and rounded half up. The rates come from the versioned rule.
 */
export function groupVat(lines: readonly { vatTreatment: VatTreatment; amountMinor: number }[]): VatGroup[] {
  const groups: VatGroup[] = [];
  for (const treatment of vatTreatments) {
    const own = lines.filter((line) => line.vatTreatment === treatment);
    if (own.length === 0) {
      continue;
    }
    const baseMinor = own.reduce((sum, line) => sum + line.amountMinor, 0);
    const percent = vatRates2026.value[treatment];
    groups.push({ treatment, percent, baseMinor, vatMinor: divideSigned(baseMinor * percent, 100) });
  }
  return groups;
}

/**
 * The amounts of an invoice, by fixed rules:
 * line = quantity x unit price, rounded to the cent half up;
 * base = sum of the lines; VAT = for each rate, sum of its lines x rate; withholding = base x percentage; all rounded half up;
 * total = base + VAT; payable = total - withholding.
 * In a rectifying invoice a price can be negative, and each amount is rounded away from zero the same way.
 * Each line has its own VAT rate. The rates come from the versioned rule, the choice from the user.
 */
export function computeInvoice(input: {
  lines: readonly InvoiceLineInput[];
  withholdingPercent: number;
  mode?: InvoiceMode;
}): InvoiceComputation {
  const rectifying = input.mode === "rectifying";
  if (input.lines.length === 0) {
    return { ok: false, problem: "no-lines" };
  }
  if (input.lines.length > maxInvoiceLines) {
    return { ok: false, problem: "too-many-lines" };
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
    if (!price.ok || price.minor === 0 || (!rectifying && price.minor < 0) || Math.abs(price.minor) > 100_000_000) {
      return { ok: false, problem: "price", line: index + 1 };
    }
    if (!isVatTreatment(raw.vatTreatment)) {
      return { ok: false, problem: "vat", line: index + 1 };
    }
    const amountMinor = divideSigned(quantityHundredths * price.minor, 100);
    if (amountMinor === 0) {
      return { ok: false, problem: "price", line: index + 1 };
    }
    lines.push({ description, quantityHundredths, unitMinor: price.minor, amountMinor, vatTreatment: raw.vatTreatment });
    baseMinor += amountMinor;
  }
  if (!Number.isSafeInteger(baseMinor) || Math.abs(baseMinor) > 10_000_000_000) {
    return { ok: false, problem: "amount" };
  }
  // The lines of a rectifying invoice cannot cancel each other out: it would correct nothing.
  if (baseMinor === 0) {
    return { ok: false, problem: "amount" };
  }
  const vat = groupVat(lines);
  const vatMinor = vat.reduce((sum, group) => sum + group.vatMinor, 0);
  const first = vat[0];
  const vatTreatment: InvoiceVatTreatment = vat.length === 1 && first ? first.treatment : "mixed";
  const withholdingMinor = divideSigned(baseMinor * input.withholdingPercent, 100);
  const totalMinor = baseMinor + vatMinor;
  return {
    ok: true,
    totals: {
      lines,
      baseMinor,
      vatTreatment,
      vat,
      vatMinor,
      withholdingPercent: input.withholdingPercent,
      withholdingMinor,
      totalMinor,
      payableMinor: totalMinor - withholdingMinor,
    },
  };
}

/** The lines of an invoice, as the starting point of the next one for the same client. */
export function sameLines(lines: readonly InvoiceLine[]): InvoiceLineInput[] {
  return lines.map((line) => ({
    description: line.description,
    quantity: formatQuantity(line.quantityHundredths, ","),
    unitPrice: minorToInput(line.unitMinor),
    vatTreatment: line.vatTreatment,
  }));
}

/** The lines of an invoice, reversed, as the starting point of the invoice that rectifies it in full. */
export function reversedLines(lines: readonly InvoiceLine[]): InvoiceLineInput[] {
  return lines.map((line) => ({
    description: line.description,
    quantity: formatQuantity(line.quantityHundredths, ","),
    unitPrice: minorToInput(-line.unitMinor),
    vatTreatment: line.vatTreatment,
  }));
}

/** -123456 to "-1234,56": the form of an amount the invoice form reads back. */
function minorToInput(minor: number): string {
  const absolute = Math.abs(minor);
  return `${minor < 0 ? "-" : ""}${Math.floor(absolute / 100)},${String(absolute % 100).padStart(2, "0")}`;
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
