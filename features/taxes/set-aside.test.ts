import { describe, expect, it } from "vitest";
import { estimateSetAside, quarterOf2026, setAsidePeriods } from "@/features/taxes/set-aside";

const eur = "EUR";
const client = { amountMinor: 106_000, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: 15, category: "client_receipt" };
const software = { amountMinor: -12_100, currency: eur, vatTreatment: "rate_21" as const, withholdingPercent: null, category: "telecom_software" };

describe("set aside", () => {
  it("finds the quarter of a 2026 date and nothing for another year", () => {
    expect([quarterOf2026("2026-01-01"), quarterOf2026("2026-03-31"), quarterOf2026("2026-04-01"), quarterOf2026("2026-09-30"), quarterOf2026("2026-12-02")]).toEqual([1, 1, 2, 3, 4]);
    expect(quarterOf2026("2027-01-01")).toBeNull();
    expect(setAsidePeriods("2026-12-02")).toEqual({
      quarter: 4,
      quarterPeriod: { from: "2026-10-01", to: "2026-12-31" },
      yearPeriod: { from: "2026-01-01", to: "2026-12-31" },
    });
    expect(setAsidePeriods("2026-05-10")?.yearPeriod.to).toBe("2026-06-30");
  });

  it("adds the VAT of the quarter and the income tax on account of the year", () => {
    // Quarter: VAT charged 210.00, VAT paid 21.00, so 189.00.
    // Year: receipts 2,000.00, expenses 100.00, 20% of 1,900.00 = 380.00, minus 300.00 withheld = 80.00.
    const estimate = estimateSetAside({ today: "2026-12-02", quarterRows: [client, software], yearRows: [client, client, software] });
    expect(estimate?.vatMinor).toBe(18_900);
    expect(estimate?.incomeTaxMinor).toBe(8_000);
    expect(estimate?.totalMinor).toBe(26_900);
    expect(estimate?.detail).toEqual({ vatChargedMinor: 21_000, vatPaidMinor: 2_100, incomeMinor: 200_000, expensesMinor: 10_000, withholdingsMinor: 30_000 });
    expect(estimate?.incomeTaxPercent).toBe(20);
  });

  it("never goes below zero and counts movements without details", () => {
    const missing = { amountMinor: 50_000, currency: eur, vatTreatment: null, withholdingPercent: null, category: "client_receipt" };
    const estimate = estimateSetAside({ today: "2026-12-02", quarterRows: [software], yearRows: [software, missing] });
    expect([estimate?.vatMinor, estimate?.incomeTaxMinor, estimate?.totalMinor, estimate?.missingDetails]).toEqual([0, 0, 0, 1]);
  });

  it("gives nothing outside 2026", () => {
    expect(estimateSetAside({ today: "2027-01-05", quarterRows: [], yearRows: [] })).toBeNull();
  });
});
