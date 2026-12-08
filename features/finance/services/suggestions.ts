import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { vatTreatments, movementVatTreatments } from "@/features/finance/invoice-amounts";
import { decimalToMinor } from "@/features/finance/money";
import { FinanceStoreError, listCategorizationRules } from "@/features/finance/services/store";
import {
  buildSuggestionContext,
  suggestionChange,
  suggestMovement,
  type MovementSuggestion,
  type PendingMovement,
  type ReviewedMovement,
} from "@/features/finance/suggestions";

const rowSchema = z.object({
  id: z.string().uuid(),
  account_id: z.string().uuid(),
  original_description: z.string(),
  amount: z.string(),
  category: z.string(),
  activity_scope: z.enum(["unreviewed", "business", "personal"]),
  vat_treatment: z.enum(movementVatTreatments).nullable(),
  withholding_percent: z.number().int().nullable(),
});

const columns = "id, account_id, original_description, amount::text, category, activity_scope, vat_treatment, withholding_percent";

/** The person's past choices read for proposals: the most recent ones are enough. */
const historyLimit = 1000;
/** Movements proposed at once. Accepting them shows the next ones. */
export const pendingLimit = 300;

type Row = z.infer<typeof rowSchema>;

function parse(data: unknown): (Row & { amountMinor: number })[] {
  const rows = z.array(rowSchema).safeParse(data ?? []);
  if (!rows.success) {
    throw new FinanceStoreError("The suggestions could not be prepared.");
  }
  return rows.data.flatMap((row) => {
    const amountMinor = decimalToMinor(row.amount);
    return amountMinor === null ? [] : [{ ...row, amountMinor }];
  });
}

function toPending(row: Row & { amountMinor: number }): PendingMovement {
  return {
    id: row.id,
    accountId: row.account_id,
    description: row.original_description,
    amountMinor: row.amountMinor,
    category: row.category,
    activityScope: row.activity_scope,
    vatTreatment: row.vat_treatment,
  };
}

export type SuggestionList = { movement: PendingMovement; suggestion: MovementSuggestion }[];

/** How many movements still need a look: a category, the activity or the VAT detail. */
export async function countPendingMovements(supabase: SupabaseClient, userId: string): Promise<number> {
  const result = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .or("category.eq.uncategorized,activity_scope.eq.unreviewed,and(activity_scope.eq.business,vat_treatment.is.null)");
  if (result.error || result.count === null) {
    throw new FinanceStoreError("The movements to sort could not be counted.");
  }
  return result.count;
}

/** Proposals for the movements that still need a look, newest first. */
export async function readSuggestions(supabase: SupabaseClient, userId: string, onlyIds?: readonly string[]): Promise<SuggestionList> {
  let pendingQuery = supabase
    .from("transactions")
    .select(columns)
    .eq("user_id", userId)
    .or("category.eq.uncategorized,activity_scope.eq.unreviewed,and(activity_scope.eq.business,vat_treatment.is.null)")
    .order("booking_date", { ascending: false })
    .order("id", { ascending: false })
    .limit(pendingLimit);
  if (onlyIds) {
    pendingQuery = pendingQuery.in("id", [...onlyIds]);
  }
  const [pending, history, rules] = await Promise.all([
    pendingQuery,
    supabase
      .from("transactions")
      .select(columns)
      .eq("user_id", userId)
      .neq("activity_scope", "unreviewed")
      .order("booking_date", { ascending: false })
      .limit(historyLimit),
    listCategorizationRules(supabase, userId),
  ]);
  if (pending.error || history.error) {
    throw new FinanceStoreError("The suggestions could not be prepared.");
  }
  const reviewed: ReviewedMovement[] = parse(history.data).flatMap((row) =>
    row.activity_scope === "unreviewed"
      ? []
      : [
          {
            accountId: row.account_id,
            description: row.original_description,
            amountMinor: row.amountMinor,
            category: row.category,
            activityScope: row.activity_scope,
            // A VAT detail still missing is no choice to repeat.
            vatTreatment: row.vat_treatment,
            withholdingPercent: row.withholding_percent,
          },
        ],
  );
  const context = buildSuggestionContext(
    reviewed,
    rules.map((rule) => ({ pattern: rule.pattern, category: rule.category })),
  );
  return parse(pending.data).flatMap((row) => {
    const movement = toPending(row);
    const suggestion = suggestMovement(movement, context);
    return suggestion ? [{ movement, suggestion }] : [];
  });
}

/**
 * Saves the proposals the person accepted. They are worked out again here from the database,
 * so the browser only says which movements, never what to write. Returns how many were saved.
 */
export async function acceptSuggestions(supabase: SupabaseClient, userId: string, ids: readonly string[] | "all"): Promise<number> {
  const list = await readSuggestions(supabase, userId, ids === "all" ? undefined : ids);
  // Movements that take the same change are saved in one request.
  const groups = new Map<string, { change: Record<string, string | number | null>; ids: string[] }>();
  for (const { movement, suggestion } of list) {
    const change = suggestionChange(movement, suggestion);
    if (Object.keys(change).length === 0) {
      continue;
    }
    const key = JSON.stringify(change);
    const group = groups.get(key) ?? { change, ids: [] };
    group.ids.push(movement.id);
    groups.set(key, group);
  }
  let saved = 0;
  for (const group of groups.values()) {
    const updated = await supabase.from("transactions").update(group.change).eq("user_id", userId).in("id", group.ids).select("id");
    if (updated.error) {
      throw new FinanceStoreError("The suggestions could not be saved.");
    }
    saved += (updated.data ?? []).length;
  }
  return saved;
}
