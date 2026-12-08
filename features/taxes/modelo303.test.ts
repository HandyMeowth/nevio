import { describe, expect, it } from "vitest";
import { estimateModelo303, modelo303UnsupportedPeriodMessage } from "@/features/taxes/modelo303";

const eur = "EUR";
const base = { year: 2026, quarter: 4, earlierCreditsMinor: 0, calculatedOn: "2026-12-02" };

function boxes(input: Parameters<typeof estimateModelo303>[0]) {
  const result = estimateModelo303(input);
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.estimate;
}

describe("estimateModelo303", () => {
  it("fills the boxes of each rate and the result", () => {
    const estimate = boxes({
      ...base,
      rows: [
        // Invoice base 1,000.00 at 21% with 15% withheld: paid 1,060.00.
        { amountMinor: 106_000, currency: eur, vatTreatment: "rate_21", withholdingPercent: 15 },
        // Base 500.00 at 21%, nothing withheld: paid 605.00.
        { amountMinor: 60_500, currency: eur, vatTreatment: "rate_21", withholdingPercent: 0 },
        // Base 200.00 at 10%: paid 220.00.
        { amountMinor: 22_000, currency: eur, vatTreatment: "rate_10", withholdingPercent: 0 },
        // Base 100.00 at 4%: paid 104.00.
        { amountMinor: 10_400, currency: eur, vatTreatment: "rate_4", withholdingPercent: 0 },
        // Purchases: 121.00 at 21% and 110.00 at 10%.
        { amountMinor: -12_100, currency: eur, vatTreatment: "rate_21", withholdingPercent: null },
        { amountMinor: -11_000, currency: eur, vatTreatment: "rate_10", withholdingPercent: null },
        // Social contribution, no VAT: in no box.
        { amountMinor: -29_400, currency: eur, vatTreatment: "no_vat", withholdingPercent: null },
      ],
    });
    expect(estimate.boxes).toEqual({
      "01": 10_000, "03": 400, "04": 20_000, "06": 2_000, "07": 150_000, "09": 31_500, "10": 0, "11": 0, "12": 0, "13": 0, "36": 0, "37": 0,
      "27": 33_900, "28": 20_000, "29": 3_100, "45": 3_100, "46": 30_800, "64": 30_800, "66": 30_800,
      "110": 0, "78": 0, "87": 0, "69": 30_800, "71": 30_800,
    });
    expect(estimate.meaning).toBe("to-pay");
    expect(estimate.counts).toEqual({ used: 7, missingDetails: 0, otherCurrency: 0, fromInvoices: 0 });
  });

  it("uses earlier credits up to the result and keeps the rest", () => {
    const rows = [{ amountMinor: 121_000, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: 0 }];
    const partial = boxes({ ...base, rows, earlierCreditsMinor: 5_000 });
    expect([partial.boxes["78"], partial.boxes["87"], partial.boxes["71"]]).toEqual([5_000, 0, 16_000]);
    const more = boxes({ ...base, rows, earlierCreditsMinor: 30_000 });
    expect([more.boxes["78"], more.boxes["87"], more.boxes["71"], more.meaning]).toEqual([21_000, 9_000, 0, "zero"]);
  });

  it("does not use a credit against a negative result, and names the outcome by quarter", () => {
    const rows = [{ amountMinor: -12_100, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: null }];
    const third = boxes({ ...base, quarter: 3, rows, earlierCreditsMinor: 4_000 });
    expect([third.boxes["46"], third.boxes["78"], third.boxes["87"], third.boxes["71"], third.meaning]).toEqual([-2_100, 0, 4_000, -2_100, "carry-forward"]);
    expect(boxes({ ...base, quarter: 4, rows }).meaning).toBe("refund-or-carry-forward");
  });

  it("leaves out movements without details or in another currency, and receipts without VAT stay out of the boxes", () => {
    const estimate = boxes({
      ...base,
      rows: [
        { amountMinor: 121_000, currency: eur, vatTreatment: null, withholdingPercent: null },
        { amountMinor: 121_000, currency: eur, vatTreatment: "rate_21", withholdingPercent: null },
        { amountMinor: 121_000, currency: "USD", vatTreatment: "rate_21", withholdingPercent: 0 },
        { amountMinor: 50_000, currency: eur, vatTreatment: "no_vat", withholdingPercent: 0 },
      ],
    });
    expect(estimate.counts).toEqual({ used: 1, missingDetails: 2, otherCurrency: 1, fromInvoices: 0 });
    expect(estimate.receiptsWithoutVatMinor).toBe(50_000);
    expect(estimate.boxes["27"]).toBe(0);
    expect(estimate.meaning).toBe("zero");
  });

  it("gives the period of each quarter and refuses anything else", () => {
    expect(boxes({ ...base, quarter: 1, rows: [] }).period).toEqual({ year: 2026, quarter: 1, from: "2026-01-01", to: "2026-03-31" });
    expect(boxes({ ...base, quarter: 2, rows: [] }).period.to).toBe("2026-06-30");
    expect(boxes({ ...base, quarter: 3, rows: [] }).period.from).toBe("2026-07-01");
    expect(estimateModelo303({ ...base, year: 2027, rows: [] })).toEqual({ ok: false, message: modelo303UnsupportedPeriodMessage });
    expect(estimateModelo303({ ...base, quarter: 5, rows: [] })).toEqual({ ok: false, message: modelo303UnsupportedPeriodMessage });
    expect(estimateModelo303({ ...base, rows: [], earlierCreditsMinor: -1 }).ok).toBe(false);
  });
});

describe("issued invoices in the Modelo 303", () => {
  const quarterInput = { year: 2026, quarter: 4 as const, rows: [], earlierCreditsMinor: 0, calculatedOn: "2026-12-31" };

  it("charges the VAT of an invoice issued in the quarter, at its own rate", () => {
    const result = estimateModelo303({
      ...quarterInput,
      issued: [{ issueDate: "2026-12-28", vatTreatment: "rate_21", baseMinor: 300_000, vatMinor: 63_000 }],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.estimate.boxes["07"]).toBe(300_000);
    expect(result.estimate.boxes["09"]).toBe(63_000);
    expect(result.estimate.boxes["71"]).toBe(63_000);
    expect(result.estimate.counts.fromInvoices).toBe(1);
  });

  it("keeps an exempt invoice out of every box and counts it apart", () => {
    const result = estimateModelo303({
      ...quarterInput,
      issued: [{ issueDate: "2026-11-02", vatTreatment: "no_vat", baseMinor: 50_000, vatMinor: 0 }],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.estimate.boxes["71"]).toBe(0);
    expect(result.estimate.receiptsWithoutVatMinor).toBe(50_000);
  });

  it("adds the invoices to the movements instead of replacing them", () => {
    const result = estimateModelo303({
      ...quarterInput,
      rows: [{ amountMinor: -12_100, currency: "EUR", vatTreatment: "rate_21", withholdingPercent: null }],
      issued: [{ issueDate: "2026-12-28", vatTreatment: "rate_21", baseMinor: 100_000, vatMinor: 21_000 }],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.estimate.boxes["09"]).toBe(21_000);
    expect(result.estimate.boxes["29"]).toBe(2_100);
    expect(result.estimate.boxes["71"]).toBe(18_900);
    expect(result.estimate.counts.used).toBe(2);
  });
});

describe("reverse charge in the Modelo 303", () => {
  it("self-assesses and deducts services bought abroad, leaving the result unchanged", () => {
    const without = boxes({ ...base, rows: [{ amountMinor: 121_000, currency: eur, vatTreatment: "rate_21", withholdingPercent: 0 }] });
    const estimate = boxes({
      ...base,
      rows: [
        { amountMinor: 121_000, currency: eur, vatTreatment: "rate_21", withholdingPercent: 0 },
        // An EU supplier invoices 90.00 without VAT, and a non-EU one 50.00.
        { amountMinor: -9_000, currency: eur, vatTreatment: "reverse_eu", withholdingPercent: null },
        { amountMinor: -5_000, currency: eur, vatTreatment: "reverse_non_eu", withholdingPercent: null },
      ],
    });
    expect(estimate.boxes["10"]).toBe(9_000);
    expect(estimate.boxes["11"]).toBe(1_890);
    expect(estimate.boxes["36"]).toBe(9_000);
    expect(estimate.boxes["37"]).toBe(1_890);
    expect(estimate.boxes["12"]).toBe(5_000);
    expect(estimate.boxes["13"]).toBe(1_050);
    expect(estimate.boxes["28"]).toBe(5_000);
    expect(estimate.boxes["29"]).toBe(1_050);
    expect(estimate.boxes["27"]).toBe(without.boxes["27"] + 1_890 + 1_050);
    expect(estimate.boxes["71"]).toBe(without.boxes["71"]);
  });
});
