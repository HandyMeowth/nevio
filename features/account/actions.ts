"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseStatelessClient } from "@/lib/supabase/stateless";
import { getSessionContext } from "@/lib/auth/session";

const neutralPasswordMessage = "The password could not be confirmed.";

export type DeletionFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

function refreshAccount() {
  revalidatePath("/overview");
  revalidatePath("/onboarding");
  revalidatePath("/settings");
  revalidatePath("/settings/profile");
  revalidatePath("/settings/professional");
  revalidatePath("/transactions");
  revalidatePath("/transactions/import");
}

async function requireUser() {
  const context = await getSessionContext();
  if (!context) {
    return { ok: false as const, message: "Sign in to change this account." };
  }
  return { ok: true as const, context };
}

export async function requestDeletionAction(_state: DeletionFormState, formData: FormData): Promise<DeletionFormState> {
  const session = await requireUser();
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const password = z.string().max(72).safeParse(formData.get("password"));
  const email = session.context.user.email.trim();
  if (!password.success || password.data.length === 0 || email === "") {
    return { status: "error", message: neutralPasswordMessage };
  }

  let confirmed = false;
  try {
    const verifier = createSupabaseStatelessClient();
    const { error } = await verifier.auth.signInWithPassword({ email, password: password.data });
    confirmed = !error;
  } catch {
    confirmed = false;
  }
  if (!confirmed) {
    return { status: "error", message: neutralPasswordMessage };
  }

  const saved = await session.context.supabase
    .from("profiles")
    .update({ deletion_requested_at: new Date().toISOString() })
    .eq("id", session.context.user.id)
    .select("id");
  if (saved.error || !Array.isArray(saved.data) || saved.data.length === 0) {
    return { status: "error", message: "The deletion request could not be saved." };
  }
  refreshAccount();
  return { status: "success", message: "Deletion requested. Your account stays available for 30 days." };
}

export async function cancelDeletionAction(_state: DeletionFormState, formData: FormData): Promise<DeletionFormState> {
  void formData;
  const session = await requireUser();
  if (!session.ok) {
    return { status: "error", message: session.message };
  }
  const saved = await session.context.supabase
    .from("profiles")
    .update({ deletion_requested_at: null })
    .eq("id", session.context.user.id)
    .select("id");
  if (saved.error || !Array.isArray(saved.data) || saved.data.length === 0) {
    return { status: "error", message: "The deletion request could not be cancelled." };
  }
  refreshAccount();
  return { status: "success", message: "Your account will be kept." };
}
