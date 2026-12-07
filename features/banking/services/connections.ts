import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { BankingError, readBankTransactions, type BankingConfig } from "@/features/banking/enable-banking";
import { movementsToRows } from "@/features/banking/mapping";
import { FinanceStoreError, importAccountCsv, listBankAccounts } from "@/features/finance/services/store";

export type BankConnection = {
  id: string;
  accountId: string;
  bankName: string;
  sessionId: string;
  accountUid: string;
  validUntil: string;
  lastSyncedAt: string | null;
};

const row = z.object({
  id: z.string().uuid(),
  account_id: z.string().uuid(),
  bank_name: z.string(),
  session_id: z.string(),
  account_uid: z.string(),
  valid_until: z.string(),
  last_synced_at: z.string().nullable(),
});

/** The user's bank connections. Null while the table does not exist or cannot be read. */
export async function readConnections(supabase: SupabaseClient, userId: string): Promise<BankConnection[] | null> {
  const result = await supabase
    .from("bank_connections")
    .select("id, account_id, bank_name, session_id, account_uid, valid_until, last_synced_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (result.error) {
    return null;
  }
  const parsed = z.array(row).safeParse(result.data ?? []);
  if (!parsed.success) {
    return null;
  }
  return parsed.data.map((item) => ({
    id: item.id,
    accountId: item.account_id,
    bankName: item.bank_name,
    sessionId: item.session_id,
    accountUid: item.account_uid,
    validUntil: item.valid_until,
    lastSyncedAt: item.last_synced_at,
  }));
}

/** Keeps the consent for this NEVIO account. One connection per account: a new consent replaces the old. */
export async function saveConnection(
  supabase: SupabaseClient,
  userId: string,
  input: { accountId: string; bankName: string; sessionId: string; accountUid: string; validUntil: string },
): Promise<boolean> {
  const result = await supabase.from("bank_connections").upsert(
    {
      user_id: userId,
      account_id: input.accountId,
      bank_name: input.bankName.slice(0, 120),
      session_id: input.sessionId,
      account_uid: input.accountUid,
      valid_until: input.validUntil,
      last_synced_at: new Date().toISOString(),
    },
    { onConflict: "user_id,account_id" },
  );
  return !result.error;
}

export async function deleteConnection(supabase: SupabaseClient, userId: string, id: string): Promise<BankConnection | null> {
  const found = (await readConnections(supabase, userId))?.find((item) => item.id === id) ?? null;
  if (!found) {
    return null;
  }
  const result = await supabase.from("bank_connections").delete().eq("id", id).eq("user_id", userId);
  return result.error ? null : found;
}

/** Days of history read on each sync: back to the last sync, with a week of overlap, never past the 89 days the consent covers. */
export function syncFrom(lastSyncedAt: string | null, now: Date): string {
  const floor = now.getTime() - 89 * 86_400_000;
  const from = lastSyncedAt ? Math.max(floor, new Date(lastSyncedAt).getTime() - 7 * 86_400_000) : floor;
  return new Date(from).toISOString().slice(0, 10);
}

export function isExpired(connection: Pick<BankConnection, "validUntil">, now: Date): boolean {
  return new Date(connection.validUntil).getTime() <= now.getTime();
}

/** Reads the new movements of one connection and imports them. Known movements are skipped by their fingerprint. */
export async function syncConnection(
  supabase: SupabaseClient,
  userId: string,
  config: BankingConfig,
  connection: BankConnection,
  now = new Date(),
): Promise<{ added: number; known: number }> {
  if (isExpired(connection, now)) {
    throw new BankingError("The bank consent has ended. Connect the bank again.", "EXPIRED");
  }
  const account = (await listBankAccounts(supabase, userId)).find((item) => item.id === connection.accountId);
  if (!account) {
    throw new FinanceStoreError("The account could not be found.");
  }
  const movements = await readBankTransactions(config, connection.accountUid, syncFrom(connection.lastSyncedAt, now));
  const rows = movementsToRows(account.id, account.currency, movements);
  const summary = await importAccountCsv(supabase, {
    userId,
    accountId: account.id,
    fileName: `${connection.bankName} ${now.toISOString().slice(0, 10)}`,
    mapping: null,
    accepted: rows.accepted,
    rejected: [],
  });
  await supabase.from("bank_connections").update({ last_synced_at: now.toISOString() }).eq("id", connection.id).eq("user_id", userId);
  return { added: summary.importedCount, known: summary.duplicateCount };
}

/** Syncs the connections not read in the last 12 hours. Quiet: a failure leaves the page as it was. */
export async function syncDueConnections(supabase: SupabaseClient, userId: string, config: BankingConfig | null, now = new Date()): Promise<number> {
  if (!config) {
    return 0;
  }
  const connections = await readConnections(supabase, userId);
  let added = 0;
  for (const connection of connections ?? []) {
    const fresh = connection.lastSyncedAt && now.getTime() - new Date(connection.lastSyncedAt).getTime() < 12 * 3_600_000;
    if (fresh || isExpired(connection, now)) {
      continue;
    }
    try {
      added += (await syncConnection(supabase, userId, config, connection, now)).added;
    } catch (error) {
      if (!(error instanceof BankingError) && !(error instanceof FinanceStoreError)) {
        throw error;
      }
    }
  }
  return added;
}
