import { describe, expect, it } from "vitest";
import { issuedIncomeTotals, issuedVatLines, type IssuedInvoice } from "@/features/invoices/tax-rows";

const quarter = { from: "2026-10-01", to: "2026-12-31" };

const invoices: IssuedInvoice[] = [
  {
    issueDate: "2026-12-28",
    withholdingMinor: 45_000,
    lines: [
      { vatTreatment: "rate_21", amountMinor: 200_000 },
      { vatTreatment: "rate_21", amountMinor: 100_000 },
    ],
  },
  {
    issueDate: "2026-11-02",
    withholdingMinor: 0,
    lines: [{ vatTreatment: "no_vat", amountMinor: 50_000 }],
  },
  // Paid in the quarter but issued in September: it belongs to the third quarter.
  { issueDate: "2026-09-30", withholdingMinor: 1_500, lines: [{ vatTreatment: "rate_21", amountMinor: 10_000 }] },
];

describe("issued invoices feeding the quarterly models", () => {
  it("groups each invoice by VAT rate, at its issue date", () => {
    const lines = issuedVatLines(invoices, quarter);
    expect(lines).toEqual([
      { issueDate: "2026-12-28", vatTreatment: "rate_21", baseMinor: 300_000, vatMinor: 63_000 },
      { issueDate: "2026-11-02", vatTreatment: "no_vat", baseMinor: 50_000, vatMinor: 0 },
    ]);
  });

  it("leaves out an invoice issued before the quarter, whatever day it was paid", () => {
    expect(issuedVatLines(invoices, quarter).some((line) => line.issueDate === "2026-09-30")).toBe(false);
    expect(issuedIncomeTotals(invoices, quarter).invoices).toBe(2);
  });

  it("adds the income before VAT and the withholdings of the period", () => {
    expect(issuedIncomeTotals(invoices, quarter)).toEqual({ baseMinor: 350_000, withholdingMinor: 45_000, invoices: 2 });
  });

  it("lets a rectifying invoice lower the quarter", () => {
    const corrected: IssuedInvoice[] = [
      ...invoices,
      { issueDate: "2026-12-30", withholdingMinor: -15_000, lines: [{ vatTreatment: "rate_21", amountMinor: -100_000 }] },
    ];
    expect(issuedIncomeTotals(corrected, quarter)).toEqual({ baseMinor: 250_000, withholdingMinor: 30_000, invoices: 3 });
    expect(issuedVatLines(corrected, quarter).at(-1)).toEqual({ issueDate: "2026-12-30", vatTreatment: "rate_21", baseMinor: -100_000, vatMinor: -21_000 });
  });

  it("counts nothing when no invoice falls in the period", () => {
    expect(issuedIncomeTotals(invoices, { from: "2026-01-01", to: "2026-03-31" })).toEqual({ baseMinor: 0, withholdingMinor: 0, invoices: 0 });
  });
});
