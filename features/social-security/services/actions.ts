"use server";

import { redirect } from "next/navigation";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { estimateFromForm } from "@/features/social-security/reta-form";
import type { RetaEstimate } from "@/features/social-security/reta";
import { todayIso } from "@/features/taxes/calendar";
import { getSessionContext } from "@/lib/auth/session";
import { signInPath } from "@/lib/auth/paths";

export type RetaActionState = {
  status: "idle" | "error" | "estimate";
  message: string;
  fieldErrors: Record<string, string>;
  estimate: RetaEstimate | null;
};

export async function estimateRetaAction(previous: RetaActionState, formData: FormData): Promise<RetaActionState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/social-security"));
  }

  let timezone = "UTC";
  try {
    const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
    if (!snapshot?.profile.onboardingCompletedAt) {
      redirect("/onboarding");
    }
    if (snapshot.profile.taxJurisdiction !== "ES") {
      return {
        status: "error",
        message: "RETA estimates are available for Spain only.",
        fieldErrors: {},
        estimate: null,
      };
    }
    timezone = snapshot.profile.timezone;
  } catch (error) {
    if (error instanceof ProfileStoreError) {
      return { status: "error", message: error.message, fieldErrors: {}, estimate: previous.estimate };
    }
    throw error;
  }

  const outcome = estimateFromForm(formData, todayIso(new Date(), timezone));
  if (!outcome.ok) {
    return {
      status: "error",
      message: outcome.message,
      fieldErrors: outcome.fieldErrors,
      estimate: previous.estimate,
    };
  }

  return { status: "estimate", message: "", fieldErrors: {}, estimate: outcome.estimate };
}
