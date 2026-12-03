import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

export class ReminderStoreError extends Error {
  constructor(public readonly reason: "read" | "save") {
    super(`Reminder store: ${reason}`);
    this.name = "ReminderStoreError";
  }
}

/** When the user turned filing reminders on, or null. */
export async function readReminderChoice(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const result = await supabase.from("profiles").select("filing_reminders_at").eq("id", userId).maybeSingle();
  if (result.error) {
    throw new ReminderStoreError("read");
  }
  const row = z.object({ filing_reminders_at: z.string().nullable() }).safeParse(result.data);
  return row.success ? row.data.filing_reminders_at : null;
}

export async function saveReminderChoice(supabase: SupabaseClient, userId: string, on: boolean): Promise<void> {
  const result = await supabase
    .from("profiles")
    .update({ filing_reminders_at: on ? new Date().toISOString() : null })
    .eq("id", userId)
    .select("id");
  if (result.error || (result.data ?? []).length !== 1) {
    throw new ReminderStoreError("save");
  }
}
