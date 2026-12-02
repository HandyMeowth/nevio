import { describe, expect, it } from "vitest";
import { activityYears, parseActivityYear, summarizeYear, type ActivityRow } from "@/features/activity/monthly";

function row(bookingDate: string, amountMinor: number, category: string, activityScope: ActivityRow["activityScope"] = "unreviewed", currency = "EUR"): ActivityRow {
  return { bookingDate, amountMinor, currency, category, activityScope };
}

describe("summarizeYear", () => {
  it("puts each movement in its month and its column, and leaves transfers out of the net", () => {
    const result = summarizeYear(
      [
        row("2026-11-30", 210_000, "salary"),
        row("2026-11-25", 121_000, "client_receipt", "business"),
        row("2026-11-29", -5_420, "groceries", "personal"),
        row("2026-11-28", -29_400, "social_contribution", "business"),
        row("2026-11-24", 3_590, "refund"),
        row("2026-11-20", -100_000, "own_account_transfer"),
        row("2026-01-02", -1_000, "uncategorized"),
      ],
      2026,
    );
    expect(result).toHaveLength(1);
    const november = result?.[0]?.months[10];
    expect(november).toEqual({
      month: 11,
      incomeMinor: 331_000,
      expensesMinor: -5_420,
      taxSocialMinor: -29_400,
      otherMinor: 3_590,
      netMinor: 299_770,
      businessInMinor: 121_000,
      businessOutMinor: -29_400,
      movements: 6,
    });
    expect(result?.[0]?.months[0]).toMatchObject({ month: 1, otherMinor: -1_000, netMinor: -1_000, movements: 1 });
    expect(result?.[0]?.months[5]).toMatchObject({ month: 6, netMinor: 0, movements: 0 });
    expect(result?.[0]?.total).toMatchObject({ incomeMinor: 331_000, expensesMinor: -5_420, taxSocialMinor: -29_400, otherMinor: 2_590, netMinor: 298_770, movements: 7 });
  });

  it("lists outflow labels with the largest outflow first", () => {
    const result = summarizeYear(
      [
        row("2026-03-01", -2_000, "meals"),
        row("2026-03-02", -3_000, "meals"),
        row("2026-04-01", -90_000, "rent"),
        row("2026-04-02", -29_400, "social_contribution"),
        row("2026-04-03", 500_000, "client_receipt"),
      ],
      2026,
    );
    expect(result?.[0]?.outflowsByCategory).toEqual([
      { category: "rent", totalMinor: -90_000, movements: 1 },
      { category: "social_contribution", totalMinor: -29_400, movements: 1 },
      { category: "meals", totalMinor: -5_000, movements: 2 },
    ]);
  });

  it("keeps currencies apart and refuses a row from another year or with a bad date", () => {
    const result = summarizeYear([row("2026-02-01", 100, "salary"), row("2026-02-01", 200, "salary", "unreviewed", "USD")], 2026);
    expect(result?.map((activity) => [activity.currency, activity.total.incomeMinor])).toEqual([
      ["EUR", 100],
      ["USD", 200],
    ]);
    expect(summarizeYear([row("2025-12-31", 100, "salary")], 2026)).toBeNull();
    expect(summarizeYear([row("2026-13-01", 100, "salary")], 2026)).toBeNull();
    expect(summarizeYear([], 2026)).toEqual([]);
  });

  it("offers the current year and the two before it", () => {
    expect(activityYears(2026)).toEqual([2026, 2025, 2024]);
    expect(parseActivityYear("2025", 2026)).toBe(2025);
    expect(parseActivityYear("2019", 2026)).toBe(2026);
    expect(parseActivityYear("abc", 2026)).toBe(2026);
    expect(parseActivityYear("", 2026)).toBe(2026);
  });
});
