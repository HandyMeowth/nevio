import { describe, expect, it } from "vitest";
import { annualVatSummary, yearOfModelo303 } from "@/features/taxes/modelo390";
import type { Modelo303Quarter } from "@/features/taxes/modelo303";

const row = (bookingDate: string, amountMinor: number) => ({
  bookingDate,
  amountMinor,
  currency: "EUR",
  category: amountMinor > 0 ? "client_receipt" : "other_expense",
  activityScope: "business" as const,
  vatTreatment: "rate_21" as const,
  withholdingPercent: amountMinor > 0 ? 0 : null,
});

describe("Modelo 390 summary", () => {
  it("adds the four quarters and carries a negative quarter into the next", () => {
    const byQuarter: Record<Modelo303Quarter, ReturnType<typeof row>[]> = {
      1: [row("2026-02-10", 121_000)],
      2: [row("2026-05-10", -242_000)],
      3: [row("2026-08-10", 121_000)],
      4: [row("2026-11-10", 121_000)],
    };
    const quarters = yearOfModelo303({ calculatedOn: "2026-12-31", rowsOf: (quarter) => ({ rows: byQuarter[quarter] }) });
    expect(quarters.every((item) => item !== null)).toBe(true);
    const summary = annualVatSummary(quarters);
    expect(summary.charged.find((line) => line.rate === 21)?.vatMinor).toBe(63_000);
    expect(summary.deductibleVatMinor).toBe(42_000);
    // Q2 leaves 420 EUR to offset: Q3 uses 210, Q4 uses the other 210, so only Q1 is paid.
    expect(summary.paidMinor).toBe(21_000);
    expect(summary.endOfYearCreditMinor).toBe(0);
  });
});
