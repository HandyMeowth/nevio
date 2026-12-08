"use server";

import { redirect } from "next/navigation";
import { completeOnboarding, saveProfessional, saveProfile } from "@/features/profile/save";
import { isCountryCode } from "@/features/profile/options";
import { ProfileStoreError, readAccountSnapshot, saveOnboardingPlan, saveProfileFields, saveSituation } from "@/features/profile/services/store";
import { getSessionContext } from "@/lib/auth/session";
import { signInPath } from "@/lib/auth/paths";

export type AccountActionState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Record<string, string>;
};

function failure(error: unknown): AccountActionState {
  if (error instanceof ProfileStoreError) {
    return { status: "error", message: error.message, fieldErrors: {} };
  }
  return { status: "error", message: "The profile could not be saved.", fieldErrors: {} };
}

export async function completeOnboardingAction(
  _state: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/onboarding"));
  }

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return { status: "error", message: "The form could not be read. Try again.", fieldErrors: {} };
  }

  try {
    const result = await completeOnboarding(context.user.id, payload, {
      async save(plan) {
        await saveOnboardingPlan(context.supabase, plan);
      },
    });
    if (!result.ok) {
      return { status: "error", message: result.message, fieldErrors: result.fieldErrors };
    }
  } catch (error) {
    return failure(error);
  }

  // Straight to the step that makes NEVIO useful: the first movements, or the Renta for an employee.
  const answers = (payload ?? {}) as { salaried?: unknown; selfEmployed?: unknown };
  redirect(answers.salaried === true && answers.selfEmployed !== true ? "/taxes#renta" : "/transactions/import?bienvenida=1");
}

export async function saveProfileAction(_state: AccountActionState, formData: FormData): Promise<AccountActionState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/settings/profile"));
  }

  let snapshot;
  try {
    snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  } catch (error) {
    return failure(error);
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  try {
    const result = await saveProfile(
      context.user.id,
      {
        displayName: formData.get("displayName"),
        preferredLanguage: formData.get("preferredLanguage"),
        countryOfResidence: formData.get("countryOfResidence"),
        taxJurisdiction: formData.get("taxJurisdiction"),
        currency: formData.get("currency"),
        timezone: formData.get("timezone"),
      },
      {
        async save(profile) {
          await saveProfileFields(context.supabase, profile);
        },
      },
    );
    if (!result.ok) {
      return { status: "error", message: result.message, fieldErrors: result.fieldErrors };
    }
  } catch (error) {
    return failure(error);
  }

  return { status: "success", message: "Profile saved.", fieldErrors: {} };
}

export async function saveProfessionalAction(
  _state: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/settings/professional"));
  }

  let snapshot;
  try {
    snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  } catch (error) {
    return failure(error);
  }
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  if (!isCountryCode(snapshot.profile.taxJurisdiction)) {
    return {
      status: "error",
      message: "Save a supported tax jurisdiction on your profile before editing professional details.",
      fieldErrors: {},
    };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return { status: "error", message: "The form could not be read. Try again.", fieldErrors: {} };
  }

  try {
    const result = await saveProfessional(context.user.id, snapshot.profile.taxJurisdiction, payload, {
      async save(plan) {
        await saveSituation(context.supabase, context.user.id, plan);
      },
    });
    if (!result.ok) {
      return { status: "error", message: result.message, fieldErrors: result.fieldErrors };
    }
  } catch (error) {
    return failure(error);
  }

  return { status: "success", message: "Professional details saved.", fieldErrors: {} };
}
