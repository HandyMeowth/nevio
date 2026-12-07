import { describe, expect, it } from "vitest";
import { rentalNetIncome } from "@/features/taxes/rental-income";
import { fifoGains } from "@/features/taxes/capital-gains";

describe("rentalNetIncome", () => {
  it("takes expenses and amortisation off the rent, then the reduction", () => {
    // 12,000 rent, 2,000 interest, 1,500 other, 3% of 60% of 200,000 = 3,600. Net 4,900, 60% off.
    const result = rentalNetIncome({ rentMinor: 1_200_000, interestAndRepairsMinor: 200_000, otherExpensesMinor: 150_000, amortisationBaseMinor: 20_000_000, buildingPercent: 60, reduction: "older" });
    expect(result).toEqual({ amortisationMinor: 360_000, cappedInterestMinor: 200_000, netMinor: 490_000, reductionMinor: 294_000, reducedNetMinor: 196_000 });
  });
  it("caps interest and repairs at the rent and gives no reduction on a loss", () => {
    const result = rentalNetIncome({ rentMinor: 300_000, interestAndRepairsMinor: 500_000, otherExpensesMinor: 50_000, amortisationBaseMinor: 0, buildingPercent: 0, reduction: "general" });
    expect(result).toMatchObject({ cappedInterestMinor: 300_000, netMinor: -50_000, reductionMinor: 0, reducedNetMinor: -50_000 });
  });
});

describe("fifoGains", () => {
  it("sells the oldest units first", () => {
    const result = fifoGains(
      [
        { security: "VWCE", kind: "buy", date: "2024-01-10", units: 10, amountMinor: 100_000 },
        { security: "VWCE", kind: "buy", date: "2025-03-10", units: 10, amountMinor: 120_000 },
        { security: "VWCE", kind: "sell", date: "2026-05-02", units: 15, amountMinor: 210_000 },
      ],
      2026,
    );
    // Cost: 1,000 + half of 1,200 = 1,600. Gain 500.
    expect(result).toEqual({ gainMinor: 50_000, unmatched: [], bySecurity: [{ security: "VWCE", gainMinor: 50_000 }] });
  });
  it("flags a sale with no purchase behind it and ignores other years", () => {
    const result = fifoGains(
      [
        { security: "ABC", kind: "sell", date: "2026-02-01", units: 5, amountMinor: 50_000 },
        { security: "XYZ", kind: "buy", date: "2024-01-01", units: 1, amountMinor: 10_000 },
        { security: "XYZ", kind: "sell", date: "2025-01-01", units: 1, amountMinor: 20_000 },
      ],
      2026,
    );
    // The ABC sale has no known cost, so it is flagged and left out; XYZ was sold in 2025.
    expect(result.unmatched).toEqual(["ABC"]);
    expect(result.gainMinor).toBe(0);
  });
});
