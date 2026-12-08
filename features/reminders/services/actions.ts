"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ReminderStoreError, saveReminderChoice } from "@/features/reminders/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

export type ReminderState = { status: "idle" | "error" };

export async function setRemindersAction(_previous: ReminderState, form: FormData): Promise<ReminderState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/calendar"));
  }
  try {
    await saveReminderChoice(context.supabase, context.user.id, form.get("reminders") === "on");
  } catch (error) {
    if (error instanceof ReminderStoreError) {
      return { status: "error" };
    }
    throw error;
  }
  revalidatePath("/calendar");
  revalidatePath("/taxes");
  return { status: "idle" };
}
