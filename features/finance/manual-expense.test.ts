import { describe, expect, it } from "vitest";
import { readManualExpense } from "@/features/finance/manual-expense";

const valid = { bookingDate: "2026-11-12", description: "  Alquiler   despacho ", amount: "181,50", category: "rent", vatTreatment: "rate_21" };

describe("a hand-typed expense", () => {
  it("reads a complete form and tidies the description", () => {
    const read = readManualExpense(valid);
    expect(read).toEqual({
      ok: true,
      expense: { bookingDate: "2026-11-12", description: "Alquiler despacho", paidMinor: 18_150, category: "rent", vatTreatment: "rate_21" },
    });
  });

  it("refuses a date outside 2026", () => {
    expect(readManualExpense({ ...valid, bookingDate: "2025-12-31" })).toEqual({ ok: false, field: "date" });
    expect(readManualExpense({ ...valid, bookingDate: "12/11/2026" })).toEqual({ ok: false, field: "date" });
  });

  it("refuses an empty or oversized description", () => {
    expect(readManualExpense({ ...valid, description: "   " })).toEqual({ ok: false, field: "description" });
    expect(readManualExpense({ ...valid, description: "a".repeat(201) })).toEqual({ ok: false, field: "description" });
  });

  it("refuses an amount that is not a positive sum paid", () => {
    expect(readManualExpense({ ...valid, amount: "0" })).toEqual({ ok: false, field: "amount" });
    expect(readManualExpense({ ...valid, amount: "-10,00" })).toEqual({ ok: false, field: "amount" });
    expect(readManualExpense({ ...valid, amount: "diez" })).toEqual({ ok: false, field: "amount" });
  });

  it("takes an expense label or the social contribution, and nothing else", () => {
    expect(readManualExpense({ ...valid, category: "social_contribution" }).ok).toBe(true);
    expect(readManualExpense({ ...valid, category: "client_receipt" })).toEqual({ ok: false, field: "category" });
    expect(readManualExpense({ ...valid, category: "not-a-label" })).toEqual({ ok: false, field: "category" });
  });

  it("needs a VAT answer it knows", () => {
    expect(readManualExpense({ ...valid, vatTreatment: "no_vat" }).ok).toBe(true);
    expect(readManualExpense({ ...valid, vatTreatment: "" })).toEqual({ ok: false, field: "vat" });
    expect(readManualExpense({ ...valid, vatTreatment: "rate_5" })).toEqual({ ok: false, field: "vat" });
  });
});
