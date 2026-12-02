"use server";

import { redirect } from "next/navigation";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { todayIso } from "@/features/taxes/calendar";
import { estimateFromForm } from "@/features/taxes/modelo130-form";
import type { Modelo130Estimate } from "@/features/taxes/modelo130";
import { getSessionContext } from "@/lib/auth/session";
import { signInPath } from "@/lib/auth/paths";

export type Modelo130ActionState = {
  status: "idle" | "error" | "estimate";
  message: string;
  fieldErrors: Record<string, string>;
  estimate: Modelo130Estimate | null;
};

export async function estimateModelo130Action(
  previous: Modelo130ActionState,
  formData: FormData,
): Promise<Modelo130ActionState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/taxes"));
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
        message: "Modelo 130 estimates are available for Spain only.",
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
