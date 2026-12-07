import { describe, expect, it } from "vitest";
import { quarterWithholdings } from "@/features/taxes/withholdings";

const row = (category: string, amountMinor: number, bookingDate = "2026-11-12") => ({
  category,
  amountMinor,
  bookingDate,
  currency: "EUR",
  vatTreatment: "rate_21" as const,
  withholdingPercent: null,
});

describe("Modelos 111 and 115", () => {
  it("takes the rent base without VAT and withholds 19%", () => {
    const result = quarterWithholdings([row("rent", -18_150), row("rent", -18_150), row("rent", -18_150), row("rent", -18_150, "2026-07-01")], { from: "2026-10-01", to: "2026-12-31" });
    expect(result.rent).toEqual({ payments: 3, baseMinor: 45_000, withholdingMinor: 8_550 });
  });
  it("lists payments for professional services", () => {
    const result = quarterWithholdings([row("professional_services", -12_100)], { from: "2026-10-01", to: "2026-12-31" });
    expect(result.professionals).toEqual({ payments: 1, paidMinor: 12_100 });
  });
});
