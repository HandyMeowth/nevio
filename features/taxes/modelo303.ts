import { deriveInvoiceAmounts, isVatTreatment, type BusinessInvoiceRow } from "@/features/finance/invoice-amounts";
import type { IssuedVatLine } from "@/features/invoices/tax-rows";
import { isIsoDate } from "@/features/taxes/rules/dates";
import { professionalWithholding2026, vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";
import { modelo303General2026 } from "@/features/taxes/rules/es/modelo-303-general";
import type { RuleSource, RuleStatus, TaxRule } from "@/features/taxes/rules/types";

export const modelo303UnsupportedPeriodMessage = "NEVIO can estimate Modelo 303 for the quarters of 2026 only.";

export const modelo303Quarters = [1, 2, 3, 4] as const;

export type Modelo303Quarter = (typeof modelo303Quarters)[number];

export const modelo303BoxOrder = ["01", "03", "04", "06", "07", "09", "10", "11", "12", "13", "27", "28", "29", "36", "37", "45", "46", "64", "66", "110", "78", "87", "69", "71"] as const;

export type Modelo303Box = (typeof modelo303BoxOrder)[number];

export type Modelo303Boxes = Record<Modelo303Box, number>;

export type Modelo303Meaning = "to-pay" | "zero" | "carry-forward" | "refund-or-carry-forward";

export type Modelo303Input = {
  year: number;
  quarter: number;
  /** Business movements booked in the quarter. Receipts already carried by an issued invoice are left out upstream. */
  rows: readonly BusinessInvoiceRow[];
  /** VAT charged by the invoices issued in the quarter. VAT falls due on the invoice date, not on payment. */
  issued?: readonly IssuedVatLine[];
  /** Box 110: VAT credits left from earlier periods, zero or positive. */
  earlierCreditsMinor: number;
  calculatedOn: string;
};

export type Modelo303Estimate = {
  kind: "estimate";
  currency: "EUR";
  jurisdiction: "ES";
  period: { year: 2026; quarter: Modelo303Quarter; from: string; to: string };
  calculatedOn: string;
  boxes: Modelo303Boxes;
  meaning: Modelo303Meaning;
  /** Movements and invoice lines used, and movements left out because a detail is missing or the currency is not EUR. */
  counts: { used: number; missingDetails: number; otherCurrency: number; fromInvoices: number };
  /** Receipts stated as "No VAT". They are in no box of this estimate. */
  receiptsWithoutVatMinor: number;
  rules: { id: string; version: string; status: RuleStatus; sources: RuleSource[] }[];
  assumptions: string[];
  sources: RuleSource[];
};

export type Modelo303Result = { ok: true; estimate: Modelo303Estimate } | { ok: false; message: string };

const quarterBounds: Record<Modelo303Quarter, { from: string; to: string }> = {
  1: { from: "2026-01-01", to: "2026-03-31" },
  2: { from: "2026-04-01", to: "2026-06-30" },
  3: { from: "2026-07-01", to: "2026-09-30" },
  4: { from: "2026-10-01", to: "2026-12-31" },
};

export function isModelo303Quarter(value: number): value is Modelo303Quarter {
  return (modelo303Quarters as readonly number[]).includes(value);
}

export function modelo303Period(quarter: Modelo303Quarter): { from: string; to: string } {
  return quarterBounds[quarter];
}

function applied(rule: TaxRule<unknown>) {
  return { id: rule.id, version: rule.version, status: rule.status, sources: rule.sources.map((source) => ({ ...source })) };
}

export function estimateModelo303(input: Modelo303Input): Modelo303Result {
  if (input.year !== 2026 || !isModelo303Quarter(input.quarter)) {
    return { ok: false, message: modelo303UnsupportedPeriodMessage };
  }
  if (!isIsoDate(input.calculatedOn)) {
    return { ok: false, message: "The calculation date is not a calendar date." };
  }
  if (!Number.isSafeInteger(input.earlierCreditsMinor) || input.earlierCreditsMinor < 0) {
    return { ok: false, message: "Credits from earlier periods have to be zero or a positive amount." };
  }

  const map = modelo303General2026.value;
  const boxes: Modelo303Boxes = {
    "01": 0, "03": 0, "04": 0, "06": 0, "07": 0, "09": 0, "10": 0, "11": 0, "12": 0, "13": 0, "27": 0, "28": 0, "29": 0, "36": 0, "37": 0,
    "45": 0, "46": 0, "64": 0, "66": 0, "110": input.earlierCreditsMinor, "78": 0, "87": 0, "69": 0, "71": 0,
  };
  const counts = { used: 0, missingDetails: 0, otherCurrency: 0, fromInvoices: 0 };
  let receiptsWithoutVatMinor = 0;

  for (const row of input.rows) {
    if (row.currency !== "EUR") {
      counts.otherCurrency += 1;
      continue;
    }
    const amounts = deriveInvoiceAmounts(row);
    if (!amounts || row.vatTreatment === null) {
      counts.missingDetails += 1;
      continue;
    }
    counts.used += 1;
    if (amounts.direction === "inflow") {
      if (row.vatTreatment === "no_vat") {
        receiptsWithoutVatMinor += amounts.baseMinor;
      } else if (isVatTreatment(row.vatTreatment)) {
        const target = map.charged[row.vatTreatment];
        boxes[target.base] += amounts.baseMinor;
        boxes[target.amount] += amounts.vatMinor;
      }
    } else if (row.vatTreatment === "reverse_eu") {
      // A service bought from another EU country: charged in 10-11, deducted in 36-37. The result does not move.
      boxes["10"] += amounts.baseMinor;
      boxes["11"] += amounts.selfAssessedVatMinor;
      boxes["36"] += amounts.baseMinor;
      boxes["37"] += amounts.selfAssessedVatMinor;
    } else if (row.vatTreatment === "reverse_non_eu") {
      // A service bought from outside the EU: other reverse-charge operations, 12-13, deducted with the current domestic ones, 28-29.
      boxes["12"] += amounts.baseMinor;
      boxes["13"] += amounts.selfAssessedVatMinor;
      boxes[map.deductibleCurrent.base] += amounts.baseMinor;
      boxes[map.deductibleCurrent.amount] += amounts.selfAssessedVatMinor;
    } else if (row.vatTreatment !== "no_vat") {
      boxes[map.deductibleCurrent.base] += amounts.baseMinor;
      boxes[map.deductibleCurrent.amount] += amounts.vatMinor;
    }
  }

  // The invoices issued in the quarter, at their own date. Their VAT is already worked out line by line.
  for (const line of input.issued ?? []) {
    counts.used += 1;
    counts.fromInvoices += 1;
    if (line.vatTreatment === "no_vat") {
      receiptsWithoutVatMinor += line.baseMinor;
      continue;
    }
    const target = map.charged[line.vatTreatment];
    boxes[target.base] += line.baseMinor;
    boxes[target.amount] += line.vatMinor;
  }

  boxes["27"] = boxes["03"] + boxes["06"] + boxes["09"] + boxes["11"] + boxes["13"];
  boxes["45"] = boxes["29"] + boxes["37"];
  boxes["46"] = boxes["27"] - boxes["45"];
  boxes["64"] = boxes["46"];
  boxes["66"] = boxes["64"];
  // Box 78 cannot exceed box 66 (box 77 is zero here), and a credit is not used against a negative result.
  boxes["78"] = boxes["66"] > 0 ? Math.min(boxes["110"], boxes["66"]) : 0;
  boxes["87"] = boxes["110"] - boxes["78"];
  boxes["69"] = boxes["66"] - boxes["78"];
  boxes["71"] = boxes["69"];

  if (!Object.values(boxes).every((value) => Number.isSafeInteger(value)) || !Number.isSafeInteger(receiptsWithoutVatMinor)) {
    return { ok: false, message: "An amount is too large to estimate." };
  }

  const result = boxes["71"];
  const meaning: Modelo303Meaning =
    result > 0 ? "to-pay" : result === 0 ? "zero" : input.quarter === 4 ? "refund-or-carry-forward" : "carry-forward";

  const rules = [applied(modelo303General2026), applied(vatRates2026), applied(professionalWithholding2026)];
  const seen = new Set<string>();
  const sources: RuleSource[] = [];
  for (const rule of rules) {
    for (const source of rule.sources) {
      if (!seen.has(source.url)) {
        seen.add(source.url);
        sources.push(source);
      }
    }
  }

  return {
    ok: true,
    estimate: {
      kind: "estimate",
      currency: "EUR",
      jurisdiction: "ES",
      period: { year: 2026, quarter: input.quarter, ...quarterBounds[input.quarter] },
      calculatedOn: input.calculatedOn,
      boxes,
      meaning,
      counts,
      receiptsWithoutVatMinor,
      rules,
      assumptions: [
        "The figures come from bank movements you marked as business, split with the VAT and the withholding you stated. A movement without those details, or not in EUR, is left out.",
        "A movement is placed in the quarter of its bank date. The return follows the invoice date, so a movement can belong to another quarter.",
        "All the VAT paid on business movements is treated as deductible, as current purchases. NEVIO does not know whether an expense is deductible, or in what share.",
        "Receipts stated as \"No VAT\" are in no box here. Exempt and non-Spanish operations have their own boxes, which are not modeled.",
        ...modelo303General2026.assumptions,
        "This is an estimate. NEVIO files nothing.",
      ],
      sources,
    },
  };
}
