import { describe, expect, it } from "vitest";
import { quickModelo303 } from "@/features/calculators/modelo303-quick";

const none = { rate_21: "", rate_10: "", rate_4: "" };
const base = { quarter: "4", sales: none, purchases: none, credits: "", calculatedOn: "2026-12-03" };

describe("quickModelo303", () => {
  it("waits for a figure", () => {
    expect(quickModelo303(base)).toEqual({ ok: false, reason: "empty" });
  });

  it("refuses a negative or unreadable amount", () => {
    expect(quickModelo303({ ...base, sales: { ...none, rate_21: "-5" } })).toEqual({ ok: false, reason: "invalid" });
    expect(quickModelo303({ ...base, credits: "abc", sales: { ...none, rate_21: "100" } })).toEqual({ ok: false, reason: "invalid" });
  });

  it("gives VAT charged minus VAT paid, with the typed bases in the boxes", () => {
    const result = quickModelo303({ ...base, sales: { rate_21: "3.000,00", rate_10: "200", rate_4: "33,33" }, purchases: { rate_21: "500", rate_10: "", rate_4: "" } });
    if (!result.ok) {
      throw new Error(result.reason);
    }
    const boxes = result.estimate.boxes;
    // 630.00 + 20.00 + 1.33 charged, 105.00 paid.
    expect(boxes["27"]).toBe(65_133);
    expect(boxes["28"]).toBe(50_000);
    expect(boxes["29"]).toBe(10_500);
    expect(boxes["71"]).toBe(54_633);
    expect(Object.values(boxes)).toContain(300_000);
    expect(Object.values(boxes)).toContain(3_333);
    expect(result.estimate.meaning).toBe("to-pay");
  });

  it("uses earlier credits up to the VAT due and keeps the rest", () => {
    const result = quickModelo303({ ...base, sales: { ...none, rate_21: "100" }, credits: "50" });
    if (!result.ok) {
      throw new Error(result.reason);
    }
    expect(result.estimate.boxes["78"]).toBe(2_100);
    expect(result.estimate.boxes["87"]).toBe(2_900);
    expect(result.estimate.boxes["71"]).toBe(0);
  });

  it("gives a negative result when only expenses are typed", () => {
    const result = quickModelo303({ ...base, purchases: { ...none, rate_21: "100" } });
    if (!result.ok) {
      throw new Error(result.reason);
    }
    expect(result.estimate.boxes["71"]).toBe(-2_100);
    expect(result.estimate.meaning).toBe("refund-or-carry-forward");
  });

  it("keeps a base exact for every cent, at each rate", () => {
    for (const rate of ["rate_21", "rate_10", "rate_4"] as const) {
      for (let cents = 1; cents <= 400; cents += 1) {
        const result = quickModelo303({ ...base, sales: { ...none, [rate]: (cents / 100).toFixed(2) } });
        if (!result.ok) {
          throw new Error(result.reason);
        }
        expect(Object.values(result.estimate.boxes), `${rate} ${cents}`).toContain(cents);
      }
    }
  });
});
