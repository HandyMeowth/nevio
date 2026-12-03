"use server";

import { estimateFromForm as estimateRetaFromForm } from "@/features/social-security/reta-form";
import type { RetaActionState } from "@/features/social-security/services/actions";
import { todayIso } from "@/features/taxes/calendar";
import { estimateFromForm as estimateModelo130FromForm } from "@/features/taxes/modelo130-form";
import type { Modelo130ActionState } from "@/features/taxes/services/actions";

// The public calculators. They run the same estimates as the app, on the figures typed
// in the form only. No account is needed, nothing is read from the database, nothing is saved.
// The rules are Spain's, so the day is counted in Madrid.

export async function estimateRetaPublicAction(previous: RetaActionState, formData: FormData): Promise<RetaActionState> {
  const outcome = estimateRetaFromForm(formData, todayIso(new Date(), "Europe/Madrid"));
  if (!outcome.ok) {
    return { status: "error", message: outcome.message, fieldErrors: outcome.fieldErrors, estimate: previous.estimate };
  }
  return { status: "estimate", message: "", fieldErrors: {}, estimate: outcome.estimate };
}

export async function estimateModelo130PublicAction(previous: Modelo130ActionState, formData: FormData): Promise<Modelo130ActionState> {
  const outcome = estimateModelo130FromForm(formData, todayIso(new Date(), "Europe/Madrid"));
  if (!outcome.ok) {
    return { status: "error", message: outcome.message, fieldErrors: outcome.fieldErrors, estimate: previous.estimate };
  }
  return { status: "estimate", message: "", fieldErrors: {}, estimate: outcome.estimate };
}
