import { describe, expect, it } from "vitest";
import { deductionChecks } from "@/features/taxes/deduction-checks";

describe("deductionChecks", () => {
  const expenses = [
    { category: "transport", hasDocument: true },
    { category: "transport", hasDocument: false },
    { category: "telecom_software", hasDocument: false },
    { category: "rent", hasDocument: true },
  ];

  it("counts expenses without a document and transport expenses, and changes nothing else", () => {
    expect(deductionChecks(expenses, "2026-12-31")).toMatchObject({ expenses: 4, withoutDocument: 2, transport: 2, carPercent: 50, ruleId: "es.vat.deduction-checks.2026" });
  });

  it("gives nothing for a year no rule covers", () => {
    expect(deductionChecks(expenses, "2027-03-31")).toBeNull();
    expect(deductionChecks(expenses, "2025-12-31")).toBeNull();
  });
});
