import { describe, expect, it } from "vitest";
import { estimateFromForm } from "@/features/social-security/reta-form";
import { retaUnpublishedYearMessage } from "@/features/social-security/reta";

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    data.set(key, value);
  }
  return data;
}

const base = {
  year: "2026",
  netIncome: "8.645,16",
  contributions: "0,00",
  companyPartner: "no",
};

describe("RETA form", () => {
  it("reads a European amount and keeps the first-bracket edge", () => {
    const result = estimateFromForm(form(base), "2026-12-02");
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.estimate.steps.monthlyIncomeMinor).toBe(67_000);
    expect(result.estimate.steps.minimumContributionMinor).toBe(20_588);
  });

  it("accepts a loss and a company partner", () => {
    const result = estimateFromForm(form({ ...base, netIncome: "-12,00", companyPartner: "yes" }), "2026-12-02");
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.estimate.steps.table).toBe("reduced");
    expect(result.estimate.steps.bracket).toBe(1);
    expect(result.estimate.inputs.companyPartner).toBe(true);
  });

  it("rejects a negative contribution and any year other than 2026", () => {
    const negative = estimateFromForm(form({ ...base, contributions: "-1,00" }), "2026-12-02");
    expect(negative.ok).toBe(false);
    if (!negative.ok) {
      expect(negative.fieldErrors.contributions).toMatch(/positive/);
    }
    const later = estimateFromForm(form({ ...base, year: "2027" }), "2026-12-02");
    expect(later).toEqual({ ok: false, message: retaUnpublishedYearMessage, fieldErrors: {} });
  });
});
