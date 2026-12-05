"use server";

import { revalidatePath } from "next/cache";
import { getSessionContext } from "@/lib/auth/session";
import { ProfileStoreError } from "@/features/profile/services/store";
import { saveTaxSituation } from "@/features/profile/services/tax-situation-store";
import {
  planTaxSituationWrite,
  taxSituationSchema,
  type TaxSituation,
  type TaxSituationFormState,
} from "@/features/profile/tax-situation";

function text(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function year(formData: FormData, name: string): number | null {
  const value = text(formData, name);
  if (value === null) {
    return null;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * The dependants arrive as parallel lists, one entry per dependant in the same order.
 * The booleans are sent as "true" or "false" strings rather than checkboxes, because an unchecked
 * checkbox sends nothing and would shift every later dependant onto the wrong row.
 */
function members(formData: FormData): TaxSituation["members"] {
  const relations = formData.getAll("memberRelation");
  const birthYears = formData.getAll("memberBirthYear");
  const shared = formData.getAll("memberShared");
  const disabilities = formData.getAll("memberDisability");
  const assistance = formData.getAll("memberNeedsAssistance");
  return relations.map((relation, index) => {
    const birthYear = String(birthYears[index] ?? "").trim();
    const parsed = Number.parseInt(birthYear, 10);
    return {
      relation: relation === "ascendant" ? ("ascendant" as const) : ("descendant" as const),
      birthYear: Number.isSafeInteger(parsed) ? parsed : null,
      shared: String(shared[index] ?? "false") === "true",
      disability: ((value: unknown) =>
        value === "standard" || value === "severe" ? value : ("none" as const))(disabilities[index]),
      needsAssistance: String(assistance[index] ?? "false") === "true",
    };
  });
}

export async function saveTaxSituationAction(
  _state: TaxSituationFormState,
  formData: FormData,
): Promise<TaxSituationFormState> {
  const context = await getSessionContext();
  if (!context) {
    return { status: "error", message: "Sign in to change this.", fieldErrors: {} };
  }

  const parsed = taxSituationSchema.safeParse({
    autonomousCommunity: text(formData, "autonomousCommunity"),
    birthYear: year(formData, "birthYear"),
    disability: text(formData, "disability") ?? "none",
    needsAssistance: String(formData.get("needsAssistance") ?? "false") === "true",
    // "unknown", or an absent field, keeps the answer null rather than inventing one.
    simplifiedModality: ((value) => (value === "true" ? true : value === "false" ? false : null))(
      text(formData, "simplifiedModality"),
    ),
    members: members(formData),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Check the highlighted fields.", fieldErrors };
  }

  const currentYear = new Date().getUTCFullYear();
  if (parsed.data.birthYear !== null && parsed.data.birthYear > currentYear) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: { birthYear: "Check the year of birth." },
    };
  }

  try {
    // The session's own client, not a stateless one: RLS reads auth.uid() from it, and a
    // client built from the public key alone has no user, so every write is refused.
    await saveTaxSituation(context.supabase, planTaxSituationWrite(context.user.id, parsed.data));
  } catch (error) {
    const message =
      error instanceof ProfileStoreError ? error.message : "Your tax situation could not be saved.";
    return { status: "error", message, fieldErrors: {} };
  }

  revalidatePath("/taxes");
  revalidatePath("/overview");
  revalidatePath("/settings/profile");
  return { status: "success", message: "Saved.", fieldErrors: {} };
}
