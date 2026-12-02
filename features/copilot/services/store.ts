import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

export class CopilotStoreError extends Error {
  constructor() {
    super("NEVIO AI could not read your settings.");
    this.name = "CopilotStoreError";
  }
}

/** When the user agreed to send figures to the language model, or null. */
export async function readAiConsent(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const result = await supabase.from("profiles").select("ai_consent_at").eq("id", userId).maybeSingle();
  if (result.error) {
    throw new CopilotStoreError();
  }
  const row = z.object({ ai_consent_at: z.string().nullable() }).safeParse(result.data);
  return row.success ? row.data.ai_consent_at : null;
}

export async function saveAiConsent(supabase: SupabaseClient, userId: string, consent: boolean): Promise<void> {
  const result = await supabase
    .from("profiles")
    .update({ ai_consent_at: consent ? new Date().toISOString() : null })
    .eq("id", userId)
    .select("id");
  if (result.error || (result.data ?? []).length !== 1) {
    throw new CopilotStoreError();
  }
}

/** Questions already counted today (UTC) for this user. */
export async function readQuestionsToday(supabase: SupabaseClient, userId: string): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const result = await supabase.from("ai_usage_daily").select("questions").eq("user_id", userId).eq("usage_date", today).maybeSingle();
  if (result.error) {
    throw new CopilotStoreError();
  }
  const row = z.object({ questions: z.number().int().min(0) }).safeParse(result.data);
  return row.success ? row.data.questions : 0;
}

/**
 * Counts one question in the database and returns the count of the day,
 * or null when the user's limit or the service limit is reached.
 */
export async function recordAiQuestion(supabase: SupabaseClient): Promise<number | null> {
  const result = await supabase.rpc("record_ai_question");
  if (result.error) {
    throw new CopilotStoreError();
  }
  const count = z.number().int().safeParse(result.data);
  if (!count.success) {
    throw new CopilotStoreError();
  }
  return count.data < 1 ? null : count.data;
}
