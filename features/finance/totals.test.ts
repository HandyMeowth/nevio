import { describe, expect, it } from "vitest";
import { totalsByCurrency } from "@/features/finance/totals";

describe("totalsByCurrency", () => {
  it("sums each kind in minor units and leaves own-account transfers out of the net", () => {
    const rows = totalsByCurrency([
      { category: "salary", currency: "EUR", total: "1000.00", movements: 1 },
      { category: "client_receipt", currency: "EUR", total: "10.5", movements: 1 },
      { category: "rent", currency: "EUR", total: "-200.50", movements: 2 },
      { category: "other_expense", currency: "EUR", total: "-40", movements: 1 },
      { category: "tax_payment", currency: "EUR", total: "-10.00", movements: 1 },
      { category: "social_contribution", currency: "EUR", total: "-5.00", movements: 1 },
      { category: "refund", currency: "EUR", total: "5.00", movements: 1 },
      { category: "loan", currency: "EUR", total: "-2.00", movements: 1 },
      { category: "uncategorized", currency: "EUR", total: "-3.00", movements: 4 },
      { category: "own_account_transfer", currency: "EUR", total: "-1000.00", movements: 1 },
      { category: "salary", currency: "USD", total: "5.00", movements: 1 },
      { category: "mystery", currency: "EUR", total: "-1.00", movements: 1 },
    ]);
    expect(rows).toEqual([
      {
        currency: "EUR",
        incomeMinor: 101050,
        expensesMinor: -24050,
        taxSocialMinor: -1500,
        refundsMinor: 500,
        financingMinor: -200,
        uncategorizedMinor: -300,
        uncategorizedMovements: 4,
        netCashFlowMinor: 75400,
      },
      {
        currency: "USD",
        incomeMinor: 500,
        expensesMinor: 0,
        taxSocialMinor: 0,
        refundsMinor: 0,
        financingMinor: 0,
        uncategorizedMinor: 0,
        uncategorizedMovements: 0,
        netCashFlowMinor: 500,
      },
    ]);
  });

  it("rejects a total that is not a decimal amount", () => {
    expect(totalsByCurrency([{ category: "salary", currency: "EUR", total: "12.345", movements: 1 }])).toBeNull();
    expect(totalsByCurrency([{ category: "salary", currency: "EUR", total: "1e2", movements: 1 }])).toBeNull();
    expect(totalsByCurrency([])).toEqual([]);
  });
});
