import { describe, expect, it } from "vitest";
import { invoiceTotals } from "@/features/invoices/totals";

const rows = [
  { issueDate: "2026-01-04", payableMinor: 100_00, paid: true, rectifying: false },
  { issueDate: "2026-03-12", payableMinor: 200_00, paid: false, rectifying: false },
  { issueDate: "2026-02-01", payableMinor: 50_00, paid: false, rectifying: false },
  { issueDate: "2026-04-01", payableMinor: 900_00, paid: false, rectifying: true },
  { issueDate: "2025-12-30", payableMinor: 700_00, paid: true, rectifying: false },
];

describe("invoice totals", () => {
  it("adds what was invoiced, collected and is still owed in the year", () => {
    const totals = invoiceTotals(rows, 2026);
    expect(totals.invoicedMinor).toBe(350_00);
    expect(totals.collectedMinor).toBe(100_00);
    expect(totals.pendingMinor).toBe(250_00);
    expect(totals.pendingCount).toBe(2);
  });

  it("names the oldest invoice still unpaid", () => {
    expect(invoiceTotals(rows, 2026).oldestPendingOn).toBe("2026-02-01");
  });

  it("leaves rectifying invoices and other years out", () => {
    const totals = invoiceTotals(rows, 2026);
    expect(totals.invoicedMinor).not.toBe(1250_00);
    expect(invoiceTotals(rows, 2025).invoicedMinor).toBe(700_00);
  });

  it("returns zeroes and no date when there is no invoice", () => {
    expect(invoiceTotals([], 2026)).toEqual({ year: 2026, invoicedMinor: 0, collectedMinor: 0, pendingMinor: 0, pendingCount: 0, oldestPendingOn: null });
  });
});
