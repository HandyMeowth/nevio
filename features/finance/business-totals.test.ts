import { describe, expect, it } from "vitest";
import { summarizeBusinessTotals } from "@/features/finance/business-totals";

describe("business period totals", () => {
  it("turns the text sums into integer cents and keeps the movement counts", () => {
    const summary = summarizeBusinessTotals(
      [
        { category: "client_receipt", currency: "EUR", total: "1000.50", movements: 2 },
        { category: "rent", currency: "EUR", total: "-200.00", movements: 1 },
        { category: "tax_payment", currency: "EUR", total: "-10.10", movements: 1 },
        { category: "own_account_transfer", currency: "EUR", total: "-50.00", movements: 3 },
      ],
      4,
    );
    expect(summary).toMatchObject({
      from: "2026-01-01",
      to: "2026-12-31",
      businessMovements: 7,
      unreviewedMovements: 4,
      currencies: [
        {
          currency: "EUR",
          incomeMinor: 100050,
          expensesMinor: -20000,
          taxSocialMinor: -1010,
        },
      ],
    });
  });

  it("refuses a total that is not a decimal text", () => {
    expect(summarizeBusinessTotals([{ category: "rent", currency: "EUR", total: "10.555", movements: 1 }], 0)).toBeNull();
  });
});
