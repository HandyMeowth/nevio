import { describe, expect, it } from "vitest";
import { quickSetAside, whatIf } from "@/features/calculators/set-aside";

const base = { income: "3000", vatTreatment: "rate_21", withholdingPercent: 15, expenses: "500", vatPaid: "105" };

describe("quickSetAside", () => {
  it("adds VAT to pay and the income tax instalment left after withholdings", () => {
    expect(quickSetAside(base)).toEqual({
      ok: true,
      estimate: {
        vatChargedMinor: 63_000,
        vatPaidMinor: 10_500,
        vatMinor: 52_500,
        netMinor: 250_000,
        incomeTaxPercent: 20,
        // 15 % of 3,000 was withheld: 450. 20 % of 2,500 is 500, so 50 is left.
        withheldMinor: 45_000,
        incomeTaxMinor: 5_000,
        totalMinor: 57_500,
      },
    });
  });

  it("never goes below zero, and treats empty expenses as none", () => {
    const result = quickSetAside({ income: "1000", vatTreatment: "no_vat", withholdingPercent: 15, expenses: "", vatPaid: "50" });
    expect(result.ok && result.estimate).toMatchObject({ vatMinor: 0, incomeTaxMinor: 5_000, totalMinor: 5_000 });
    const loss = quickSetAside({ ...base, income: "100", expenses: "900", withholdingPercent: 0 });
    expect(loss.ok && loss.estimate).toMatchObject({ netMinor: -80_000, incomeTaxMinor: 0 });
  });

  it("says which field is wrong", () => {
    expect(quickSetAside({ ...base, income: "" })).toEqual({ ok: false, field: "income" });
    expect(quickSetAside({ ...base, expenses: "-5" })).toEqual({ ok: false, field: "expenses" });
    expect(quickSetAside({ ...base, vatTreatment: "rate_5" })).toEqual({ ok: false, field: "vatTreatment" });
    expect(quickSetAside({ ...base, withholdingPercent: 19 })).toEqual({ ok: false, field: "withholdingPercent" });
  });
});

describe("whatIf", () => {
  const start = { income: "3000", vatTreatment: "rate_21", withholdingPercent: 15, expenses: "", vatPaid: "" };

  it("gives both figures and their difference", () => {
    const result = whatIf(start, { extraIncomeMinor: 100_000, extraExpenseMinor: 0, expenseVatPercent: 21 });
    if (!result) {
      throw new Error("no result");
    }
    expect(result.afterMinor).toBeGreaterThan(result.baseMinor);
    expect(result.deltaMinor).toBe(result.afterMinor - result.baseMinor);
    // 1,000.00 more invoiced at 21%: 210.00 of VAT, and 20% of 1,000.00 less the 15% withheld.
    expect(result.deltaMinor).toBe(21_000 + 20_000 - 15_000);
  });

  it("lowers the figure when an expense is added, by its VAT and by the income tax share", () => {
    const result = whatIf(start, { extraIncomeMinor: 0, extraExpenseMinor: 50_000, expenseVatPercent: 21 });
    expect(result?.deltaMinor).toBe(-(10_500 + 10_000));
  });

  it("gives nothing when the figures are not usable", () => {
    expect(whatIf({ ...start, income: "" }, { extraIncomeMinor: 0, extraExpenseMinor: 0, expenseVatPercent: 21 })).toBeNull();
  });
});
