import { describe, expect, it } from "vitest";
import { quickSetAside } from "@/features/calculators/set-aside";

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
