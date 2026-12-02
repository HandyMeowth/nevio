import { describe, expect, it } from "vitest";
import { neutralizeCsvCell, transactionsToCsv } from "@/features/finance/export-format";

describe("csv export cells", () => {
  it("prefixes formula characters and leaves the amount sign alone", () => {
    expect(neutralizeCsvCell("=cmd")).toBe("'=cmd");
    expect(neutralizeCsvCell("+1")).toBe("'+1");
    expect(neutralizeCsvCell("-1")).toBe("'-1");
    expect(neutralizeCsvCell("@x")).toBe("'@x");
    expect(neutralizeCsvCell("\t1")).toBe("'\t1");
    expect(neutralizeCsvCell("\r1")).toBe("'\r1");
    expect(neutralizeCsvCell("cafe")).toBe("cafe");
    expect(neutralizeCsvCell("-12.50", true)).toBe("-12.50");
    expect(neutralizeCsvCell("=12.50", true)).toBe("=12.50");
  });

  it("writes transaction amounts as decimal text and neutralizes the other cells", () => {
    const csv = transactionsToCsv([
      {
        account_id: "11111111-1111-4111-8111-111111111111",
        booking_date: "2026-01-02",
        value_date: null,
        amount: "-12.50",
        currency: "EUR",
        original_description: "=cmd, \"now\"",
        normalized_description: "cafe",
        balance_after: "-100.00",
        category: "uncategorized",
        category_status: "uncategorized",
        activity_scope: "business",
        vat_treatment: "rate_21",
        withholding_percent: "15",
        fingerprint: "ab".repeat(32),
      },
    ]);
    expect(csv.split("\n")[0]).toBe(
      "account_id,booking_date,value_date,amount,currency,original_description,normalized_description,balance_after,category,category_status,activity_scope,vat_treatment,withholding_percent,fingerprint",
    );
    expect(csv).toContain(",-12.50,EUR,");
    expect(csv).toContain(`"'=cmd, ""now"""`);
    expect(csv).toContain(",'-100.00,");
    expect(csv).toContain(",business,");
  });
});
