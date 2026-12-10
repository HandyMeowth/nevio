import { estimateModelo303, modelo303Quarters, type Modelo303Estimate, type Modelo303Input, type Modelo303Quarter } from "@/features/taxes/modelo303";

export type AnnualVatSummary = {
  year: 2026;
  /** The estimate of each quarter, in order. A quarter that could not be estimated is null. */
  quarters: (Modelo303Estimate | null)[];
  /** Taxable bases and VAT charged by rate, summed over the year. */
  charged: { rate: 4 | 10 | 21; baseMinor: number; vatMinor: number }[];
  /** Services bought from another EU country, self-assessed at 21 % (Modelo 303 boxes 10-11). */
  euServices: { baseMinor: number; vatMinor: number };
  /** Other reverse-charge purchases, such as services from outside the EU (Modelo 303 boxes 12-13). */
  otherReverseCharge: { baseMinor: number; vatMinor: number };
  chargedTotalMinor: number;
  /** Deductible VAT on current domestic purchases, the other reverse-charge purchases included. */
  deductibleBaseMinor: number;
  deductibleVatMinor: number;
  /** Deductible VAT on the services bought from another EU country (Modelo 303 boxes 36-37). */
  euServicesDeductible: { baseMinor: number; vatMinor: number };
  /** Sum of the quarters' results: positive amounts were paid, negative ones carried forward. */
  paidMinor: number;
  /** The last quarter's result when it is negative: to be refunded or carried to next year. */
  endOfYearCreditMinor: number;
};

/**
 * The four 2026 quarters of Modelo 303, each carrying forward the credit the one before left.
 * The rows of each quarter are passed in: the app reads them from the database, the demo from its sample.
 */
export function yearOfModelo303(input: {
  calculatedOn: string;
  rowsOf: (quarter: Modelo303Quarter) => Pick<Modelo303Input, "rows" | "issued">;
}): (Modelo303Estimate | null)[] {
  let credits = 0;
  return modelo303Quarters.map((quarter) => {
    const { rows, issued } = input.rowsOf(quarter);
    const result = estimateModelo303({ year: 2026, quarter, rows, issued, earlierCreditsMinor: credits, calculatedOn: input.calculatedOn });
    if (!result.ok) {
      return null;
    }
    const boxes = result.estimate.boxes;
    // What is left to offset next quarter: the unused earlier credit plus this quarter's negative result.
    credits = boxes["87"] + Math.max(0, -boxes["71"]);
    return result.estimate;
  });
}

/** The annual VAT summary (Modelo 390) as the sum of the year's Modelo 303 estimates. */
export function annualVatSummary(quarters: (Modelo303Estimate | null)[]): AnnualVatSummary {
  const sum = (box: keyof Modelo303Estimate["boxes"]) => quarters.reduce((total, item) => total + (item?.boxes[box] ?? 0), 0);
  const charged = [
    { rate: 4 as const, baseMinor: sum("01"), vatMinor: sum("03") },
    { rate: 10 as const, baseMinor: sum("04"), vatMinor: sum("06") },
    { rate: 21 as const, baseMinor: sum("07"), vatMinor: sum("09") },
  ];
  const last = quarters[3];
  return {
    year: 2026,
    quarters,
    charged,
    euServices: { baseMinor: sum("10"), vatMinor: sum("11") },
    otherReverseCharge: { baseMinor: sum("12"), vatMinor: sum("13") },
    chargedTotalMinor: sum("27"),
    deductibleBaseMinor: sum("28"),
    deductibleVatMinor: sum("29"),
    euServicesDeductible: { baseMinor: sum("36"), vatMinor: sum("37") },
    paidMinor: quarters.reduce((total, item) => total + Math.max(0, item?.boxes["71"] ?? 0), 0),
    endOfYearCreditMinor: last && last.boxes["71"] < 0 ? -last.boxes["71"] + last.boxes["87"] : (last?.boxes["87"] ?? 0),
  };
}
