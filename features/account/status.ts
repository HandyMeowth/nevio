import "server-only";

import { z } from "zod";
import { deletionDateLabel } from "@/features/account/deletion";
import { getSessionContext } from "@/lib/auth/session";

const rowSchema = z.object({
  deletion_requested_at: z.string().nullable(),
  timezone: z.string(),
});

export async function readDeletionLabel(): Promise<string | null> {
  try {
    const context = await getSessionContext();
    if (!context) {
      return null;
    }
    const result = await context.supabase
      .from("profiles")
      .select("deletion_requested_at, timezone")
      .eq("id", context.user.id)
      .maybeSingle();
    if (result.error) {
      return null;
    }
    const row = rowSchema.safeParse(result.data);
    if (!row.success || !row.data.deletion_requested_at) {
      return null;
    }
    const requested = new Date(row.data.deletion_requested_at);
    if (Number.isNaN(requested.getTime())) {
      return null;
    }
    return deletionDateLabel(requested, row.data.timezone);
  } catch {
    return null;
  }
}
