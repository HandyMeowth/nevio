import { describe, expect, it } from "vitest";
import { proposePayments } from "@/features/invoices/payments";

const invoice = (id: string, issueDate: string, payableMinor: number) => ({ id, issueDate, payableMinor });
const inflow = (id: string, bookingDate: string, amountMinor: number) => ({ id, bookingDate, amountMinor, description: `Transferencia ${id}` });

describe("proposePayments", () => {
  it("proposes the movement of the same amount, dated on or after the invoice", () => {
    const result = proposePayments([invoice("f1", "2026-11-10", 106_000)], [inflow("m1", "2026-11-09", 106_000), inflow("m2", "2026-11-10", 106_000), inflow("m3", "2026-11-20", 105_999)], new Set());
    expect(result).toEqual([{ invoiceId: "f1", candidates: [inflow("m2", "2026-11-10", 106_000)], sure: true }]);
  });

  it("is not sure when an invoice has several candidates, or a movement fits several invoices", () => {
    const several = proposePayments([invoice("f1", "2026-11-01", 50_000)], [inflow("m2", "2026-11-15", 50_000), inflow("m1", "2026-11-05", 50_000)], new Set());
    expect(several).toEqual([{ invoiceId: "f1", candidates: [inflow("m1", "2026-11-05", 50_000), inflow("m2", "2026-11-15", 50_000)], sure: false }]);
    const shared = proposePayments([invoice("f1", "2026-11-01", 50_000), invoice("f2", "2026-11-02", 50_000)], [inflow("m1", "2026-11-05", 50_000)], new Set());
    expect(shared.map((proposal) => proposal.sure)).toEqual([false, false]);
  });

  it("leaves out movements already linked, money paid out, and invoices with nothing to receive", () => {
    expect(proposePayments([invoice("f1", "2026-11-01", 50_000)], [inflow("m1", "2026-11-05", 50_000)], new Set(["m1"]))).toEqual([]);
    expect(proposePayments([invoice("f1", "2026-11-01", 50_000)], [inflow("m1", "2026-11-05", -50_000)], new Set())).toEqual([]);
    expect(proposePayments([invoice("f1", "2026-11-01", 0)], [inflow("m1", "2026-11-05", 0)], new Set())).toEqual([]);
  });
});
