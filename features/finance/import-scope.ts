import type { ActivityScope } from "@/features/finance/schema";

export const transactionImportUpsert = {
  onConflict: "account_id,fingerprint",
  ignoreDuplicates: true,
  defaultToNull: false,
} as const;

export type StoredActivity = {
  accountId: string;
  fingerprint: string;
  activityScope: ActivityScope;
};

/** A matching fingerprint is left untouched, including a scope the person already chose. */
export function importWithoutResettingScope(
  existing: readonly StoredActivity[],
  incoming: readonly { accountId: string; fingerprint: string }[],
): { stored: StoredActivity[]; importedCount: number; duplicateCount: number } {
  const stored = existing.map((row) => ({ ...row }));
  let importedCount = 0;
  let duplicateCount = 0;
  for (const row of incoming) {
    const match = stored.find((item) => item.accountId === row.accountId && item.fingerprint === row.fingerprint);
    if (match) {
      duplicateCount += 1;
      continue;
    }
    stored.push({ accountId: row.accountId, fingerprint: row.fingerprint, activityScope: "unreviewed" });
    importedCount += 1;
  }
  return { stored, importedCount, duplicateCount };
}
