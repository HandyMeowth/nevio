import { describe, expect, it } from "vitest";
import { batchCounters, cleanTransactionSearch, importFileName, parseTransactionQuery, transactionPageHref } from "@/features/finance/schema";

describe("finance schema", () => {
  it("keeps import counters consistent", () => {
    expect(batchCounters(5, 2, 3)).toEqual({
      rowCount: 7,
      importedCount: 3,
      duplicateCount: 2,
      rejectedCount: 2,
    });
    expect(batchCounters(4, 0, 0)).toEqual({
      rowCount: 4,
      importedCount: 0,
      duplicateCount: 4,
      rejectedCount: 0,
    });
    expect(() => batchCounters(1, 0, 2)).toThrow("The import could not be saved.");
  });

  it("uses a safe file label and a safe search", () => {
    expect(importFileName("C:\\exports\\statement.csv")).toBe("statement.csv");
    expect(importFileName("   ")).toBe("statement.csv");
    expect(cleanTransactionSearch("  cafe, 12.50  ")).toBe("cafe 12.50");
    expect(cleanTransactionSearch("%_%")).toBeNull();
  });

  it("parses list filters without keeping an invalid period", () => {
    const parsed = parseTransactionQuery({
      account: "11111111-1111-4111-8111-111111111111",
      from: "2024-02-02",
      to: "2024-01-01",
      q: "cafe",
      page: "2",
    });
    expect(parsed.accountId).toBe("11111111-1111-4111-8111-111111111111");
    expect(parsed.from).toBeNull();
    expect(parsed.to).toBeNull();
    expect(parsed.message).toBe("The period is invalid.");
    expect(parsed.search).toBe("cafe");
    expect(parsed.page).toBe(2);
    expect(transactionPageHref({ ...parsed, from: "2024-01-01", to: "2024-02-02" }, 2)).toBe(
      "/transactions?account=11111111-1111-4111-8111-111111111111&from=2024-01-01&to=2024-02-02&q=cafe&page=2",
    );
    const categorized = parseTransactionQuery({ category: "rent", uncategorized: "1", page: "1" });
    expect(categorized.category).toBe("rent");
    expect(categorized.uncategorizedOnly).toBe(true);
    expect(transactionPageHref(categorized, 1)).toBe("/transactions?category=rent&uncategorized=1");
    expect(parseTransactionQuery({ category: "not-real" }).category).toBeNull();
    const missingVat = parseTransactionQuery({ scope: "business", vat: "missing", page: "1" });
    expect(missingVat.missingVatOnly).toBe(true);
    expect(transactionPageHref(missingVat, 1)).toBe("/transactions?vat=missing&scope=business");
    expect(parseTransactionQuery({ vat: "21" }).missingVatOnly).toBe(false);
    const scoped = parseTransactionQuery({ scope: "business", page: "1" });
    expect(scoped.scope).toBe("business");
    expect(transactionPageHref(scoped, 1)).toBe("/transactions?scope=business");
    expect(parseTransactionQuery({ scope: "office" }).scope).toBeNull();
  });
});
