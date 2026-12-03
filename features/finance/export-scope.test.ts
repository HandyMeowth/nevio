import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("transaction export", () => {
  it("copies activity_scope into the csv rows and keeps it on the json transaction", async () => {
    const { exportTransactions } = await import("@/features/finance/services/export");
    const row = {
      id: "55555555-5555-4555-8555-555555555555",
      account_id: "22222222-2222-4222-8222-222222222222",
      import_batch_id: "33333333-3333-4333-8333-333333333333",
      booking_date: "2026-06-01",
      value_date: null,
      amount: "15.00",
      currency: "EUR",
      original_description: "Client payment",
      normalized_description: "client payment",
      balance_after: null,
      original_row: { Date: "2026-06-01" },
      fingerprint: "ab".repeat(32),
      category: "uncategorized",
      category_status: "uncategorized",
      activity_scope: "personal" as const,
      vat_treatment: null,
      withholding_percent: null,
      created_at: "2026-06-01T00:00:00.000Z",
      updated_at: "2026-06-01T00:00:00.000Z",
    };
    const exported = exportTransactions({
      profile: null,
      employment: [],
      activity: [],
      accounts: [],
      imports: [],
      transactions: [row],
      rules: [],
      documents: [],
      invoicing: { issuer: [], clients: [], invoices: [], emails: [] },
    });
    expect(exported[0]?.activity_scope).toBe("personal");
    expect(JSON.stringify({ transactions: [row] })).toContain('"activity_scope":"personal"');
  });
});
