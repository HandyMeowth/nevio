export type Actor = { userId: string } | null;

export type OwnedRecord = {
  id: string;
  ownerId: string;
};

/**
 * Application-side model of the row level security predicate
 * `owner = auth.uid()`. PostgreSQL policies in
 * `supabase/migrations/20261201120000_user_foundation.sql` are the
 * enforcement layer. `supabase/tests/rls_checks.sql` runs that layer
 * when a local Supabase database exists.
 */
export function readOwnedRows<T extends { ownerId: string }>(actor: Actor, rows: readonly T[]): T[] {
  if (!actor) {
    return [];
  }
  return rows.filter((row) => row.ownerId === actor.userId);
}

export function updateOwnedRow<T extends OwnedRecord>(
  actor: Actor,
  rows: readonly T[],
  rowId: string,
  patch: Partial<T>,
): { rows: T[]; updated: boolean } {
  const visible = readOwnedRows(actor, rows);
  if (!visible.some((row) => row.id === rowId)) {
    return { rows: [...rows], updated: false };
  }

  return {
    updated: true,
    rows: rows.map((row) => {
      if (row.id !== rowId) {
        return row;
      }
      return { ...row, ...patch, id: row.id, ownerId: row.ownerId };
    }),
  };
}

export function deleteOwnedRow<T extends OwnedRecord>(
  actor: Actor,
  rows: readonly T[],
  rowId: string,
): { rows: T[]; deleted: boolean } {
  const visible = readOwnedRows(actor, rows);
  if (!visible.some((row) => row.id === rowId)) {
    return { rows: [...rows], deleted: false };
  }
  return { deleted: true, rows: rows.filter((row) => row.id !== rowId) };
}

export function assertOwnedIds(actorUserId: string, ownerIds: readonly string[]) {
  if (ownerIds.some((ownerId) => ownerId !== actorUserId)) {
    throw new Error("Refusing to write a record for another user.");
  }
}
