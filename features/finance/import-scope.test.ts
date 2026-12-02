import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ColumnMapping } from "@/features/finance/csv/mapping";
import type { AcceptedCsvRow } from "@/features/finance/csv/rows";
import { transactionImportUpsert } from "@/features/finance/import-scope";

vi.mock("server-only", () => ({}));

const userId = "11111111-1111-4111-8111-111111111111";
const accountId = "22222222-2222-4222-8222-222222222222";
const batchIds = ["33333333-3333-4333-8333-333333333333", "44444444-4444-4444-8444-444444444444"];
const fingerprint = "ab".repeat(32);

type Stored = {
  account_id: string;
  fingerprint: string;
  activity_scope: string;
  import_batch_id: string;
};

function fakeClient(stored: Stored[]) {
  let batches = 0;
  const upserts: { rows: Record<string, unknown>[]; options: Record<string, unknown> }[] = [];

  function from(table: string) {
    let operation = "select";
    let payload: unknown;
    const builder = {
      select() {
        return builder;
      },
      insert(row: unknown) {
        operation = "insert";
        payload = row;
        return builder;
      },
      update(row: unknown) {
        operation = "update";
        payload = row;
        return builder;
      },
      eq() {
        return builder;
      },
      order() {
        return builder;
      },
      upsert(rows: Record<string, unknown>[], options: Record<string, unknown>) {
        operation = "upsert";
        payload = { rows, options };
        return Promise.resolve(finish());
      },
      maybeSingle() {
        return Promise.resolve(finish());
      },
      single() {
        return Promise.resolve(finish());
      },
      then(onFulfilled: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) {
        return Promise.resolve(finish()).then(onFulfilled, onRejected);
      },
    };

    function finish() {
      if (table === "bank_accounts" && operation === "select") {
        return { data: { id: accountId, currency: "EUR" }, error: null };
      }
      if (table === "bank_accounts" && operation === "update") {
        return { error: null };
      }
      if (table === "categorization_rules") {
        return { data: [], error: null };
      }
      if (table === "import_batches" && operation === "insert") {
        const id = batchIds[batches];
        batches += 1;
        return { data: { id }, error: null };
      }
      if (table === "import_batches" && operation === "update") {
        return { error: null };
      }
      if (table === "transactions" && operation === "upsert") {
        const body = payload as { rows: Record<string, unknown>[]; options: Record<string, unknown> };
        upserts.push(body);
        if (body.options.ignoreDuplicates !== true) {
          for (const row of body.rows) {
            const index = stored.findIndex((item) => item.account_id === row.account_id && item.fingerprint === row.fingerprint);
            const next = {
              account_id: String(row.account_id),
              fingerprint: String(row.fingerprint),
              activity_scope: typeof row.activity_scope === "string" ? row.activity_scope : "unreviewed",
              import_batch_id: String(row.import_batch_id),
            };
            if (index >= 0) {
              stored[index] = next;
            } else {
              stored.push(next);
            }
          }
        } else {
          for (const row of body.rows) {
            const exists = stored.some((item) => item.account_id === row.account_id && item.fingerprint === row.fingerprint);
            if (exists) {
              continue;
            }
            stored.push({
              account_id: String(row.account_id),
              fingerprint: String(row.fingerprint),
              activity_scope: "unreviewed",
              import_batch_id: String(row.import_batch_id),
            });
          }
        }
        return { error: null };
      }
      if (table === "transactions" && operation === "select") {
        const batchId = batchIds[batches - 1];
        return { data: null, error: null, count: stored.filter((row) => row.import_batch_id === batchId).length };
      }
      return { data: null, error: { message: `unexpected ${table} ${operation}` } };
    }

    return builder;
  }

  return { client: { from } as unknown as SupabaseClient, upserts };
}

const mapping = { date: "Date", description: "Description", amount: "Amount" } as ColumnMapping;

const accepted: AcceptedCsvRow[] = [
  {
    line: 2,
    bookingDate: "2026-06-01",
    valueDate: null,
    amountMinor: 1500,
    originalDescription: "Client payment",
    normalizedDescription: "client payment",
    balanceMinor: null,
    fingerprint,
    raw: { Date: "2026-06-01", Description: "Client payment", Amount: "15.00" },
  },
];

describe("csv reimport", () => {
  it("leaves a marked movement as business when the same row is imported again", async () => {
    const stored: Stored[] = [];
    const { client, upserts } = fakeClient(stored);
    const { importAccountCsv } = await import("@/features/finance/services/store");
    const first = await importAccountCsv(client, {
      userId,
      accountId,
      fileName: "june.csv",
      mapping,
      accepted,
      rejected: [],
    });
    expect(first.importedCount).toBe(1);
    expect(stored[0]?.activity_scope).toBe("unreviewed");
    const marked = stored[0];
    if (!marked) {
      throw new Error("missing row");
    }
    marked.activity_scope = "business";

    const second = await importAccountCsv(client, {
      userId,
      accountId,
      fileName: "june-again.csv",
      mapping,
      accepted,
      rejected: [],
    });
    expect(second).toMatchObject({ importedCount: 0, duplicateCount: 1 });
    expect(stored).toHaveLength(1);
    expect(stored[0]?.activity_scope).toBe("business");
    expect(upserts).toHaveLength(2);
    for (const upsert of upserts) {
      expect(upsert.options).toEqual(transactionImportUpsert);
      for (const row of upsert.rows) {
        expect(row).not.toHaveProperty("activity_scope");
      }
    }
  });
});
