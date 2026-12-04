import { describe, expect, it } from "vitest";
import { filingChecks } from "@/features/taxes/filing-checks";
import { estimateModelo303, type Modelo303Estimate } from "@/features/taxes/modelo303";

function estimate(rows: Parameters<typeof estimateModelo303>[0]["rows"]): Modelo303Estimate {
  const result = estimateModelo303({ year: 2026, quarter: 4, rows, earlierCreditsMinor: 0, calculatedOn: "2026-12-03" });
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.estimate;
}

const sale = { amountMinor: 121_000, currency: "EUR", vatTreatment: "rate_21" as const, withholdingPercent: 0 };

describe("filingChecks", () => {
  it("stops on an empty quarter", () => {
    expect(filingChecks(estimate([]), null)).toEqual([{ id: "noMovements", level: "stop", count: 0 }]);
  });

  it("stops on movements the estimate had to leave out", () => {
    const checks = filingChecks(estimate([sale, { ...sale, vatTreatment: null }]), null);
    expect(checks).toContainEqual({ id: "missingDetails", level: "stop", count: 1 });
  });

  it("asks for a look at other currencies, receipts without VAT and the expense checks", () => {
    const checks = filingChecks(estimate([sale, { ...sale, currency: "GBP" }, { ...sale, vatTreatment: "no_vat" }]), {
      expenses: 3,
      withoutDocument: 2,
      transport: 1,
      carPercent: 50,
      ruleId: "es.vat.deduction-checks.2026",
      sourceUrl: "https://sede.agenciatributaria.gob.es/x",
    });
    expect(checks.map((check) => check.id)).toEqual(["otherCurrency", "receiptsWithoutVat", "withoutDocument", "transport"]);
    expect(checks.every((check) => check.level === "look")).toBe(true);
    expect(checks.find((check) => check.id === "receiptsWithoutVat")?.count).toBe(121_000);
  });

  it("says nothing when the quarter is clean", () => {
    expect(filingChecks(estimate([sale]), { expenses: 1, withoutDocument: 0, transport: 0, carPercent: 50, ruleId: "r", sourceUrl: "https://x" })).toEqual([]);
  });
});

describe("receipts that belong to no invoice", () => {
  it("stops the file when the user issues invoices and a receipt is unlinked", () => {
    const checks = filingChecks(estimate([sale]), null, { issuesInvoices: true, unlinkedReceipts: 2 });
    expect(checks.find((check) => check.id === "unlinkedReceipts")).toEqual({ id: "unlinkedReceipts", level: "stop", count: 2 });
  });

  it("says nothing when the user issues no invoice in NEVIO", () => {
    const checks = filingChecks(estimate([sale]), null, { issuesInvoices: false, unlinkedReceipts: 5 });
    expect(checks.some((check) => check.id === "unlinkedReceipts")).toBe(false);
  });

  it("says nothing when every receipt is linked", () => {
    const checks = filingChecks(estimate([sale]), null, { issuesInvoices: true, unlinkedReceipts: 0 });
    expect(checks.some((check) => check.id === "unlinkedReceipts")).toBe(false);
  });
});
