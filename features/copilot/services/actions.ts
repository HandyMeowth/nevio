"use server";

import { hasPlanAccess } from "@/features/billing/services/access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkQuestion, copilotDailyLimit, copilotInput, copilotInstructions } from "@/features/copilot/prompt";
import { loadCopilotContext } from "@/features/copilot/services/load";
import { askModel } from "@/features/copilot/services/openai";
import { CopilotStoreError, readAiConsent, recordAiQuestion, saveAiConsent } from "@/features/copilot/services/store";
import { FinanceStoreError } from "@/features/finance/services/store";
import { ProfileStoreError, readAccountSnapshot } from "@/features/profile/services/store";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";
import { uiLocale } from "@/lib/i18n/locale";

export type CopilotErrorCode = "empty" | "too-long" | "no-consent" | "limit" | "not-configured" | "failed" | "store" | "plan";

export type AskState =
  | { status: "idle" }
  | { status: "error"; code: CopilotErrorCode }
  | { status: "answer"; question: string; answer: string; remaining: number };

export type ConsentState = { status: "idle" | "error" };

async function requireAccount() {
  const context = await getSessionContext();
  if (!context) {
    redirect(signInPath("/copilot"));
  }
  const snapshot = await readAccountSnapshot(context.supabase, context.user.id);
  if (!snapshot?.profile.onboardingCompletedAt) {
    redirect("/onboarding");
  }
  return { context, snapshot };
}

export async function setAiConsentAction(_previous: ConsentState, formData: FormData): Promise<ConsentState> {
  const consent = formData.get("consent") === "yes";
  try {
    const { context } = await requireAccount();
    await saveAiConsent(context.supabase, context.user.id, consent);
  } catch (error) {
    if (error instanceof CopilotStoreError || error instanceof ProfileStoreError) {
      return { status: "error" };
    }
    throw error;
  }
  revalidatePath("/copilot");
  return { status: "idle" };
}

export async function askCopilotAction(_previous: AskState, formData: FormData): Promise<AskState> {
  const raw = formData.get("question");
  const checked = checkQuestion(typeof raw === "string" ? raw : "");
  if (!checked.ok) {
    return { status: "error", code: checked.reason };
  }
  try {
    const { context, snapshot } = await requireAccount();
    if (!(await hasPlanAccess(context.supabase, context.user))) {
      return { status: "error", code: "plan" };
    }
    if (!(await readAiConsent(context.supabase, context.user.id))) {
      return { status: "error", code: "no-consent" };
    }
    if ((process.env.OPENAI_API_KEY ?? "").trim() === "") {
      return { status: "error", code: "not-configured" };
    }
    const figures = await loadCopilotContext(context.supabase, context.user.id, snapshot);
    // Counted before the model is called, so a failed or slow call cannot be repeated for free.
    const count = await recordAiQuestion(context.supabase);
    if (count === null) {
      return { status: "error", code: "limit" };
    }
    const result = await askModel({
      instructions: copilotInstructions(uiLocale(snapshot.profile.preferredLanguage)),
      input: copilotInput(figures, checked.question),
    });
    if (!result.ok) {
      return { status: "error", code: result.reason };
    }
    return { status: "answer", question: checked.question, answer: result.answer, remaining: Math.max(copilotDailyLimit - count, 0) };
  } catch (error) {
    if (error instanceof CopilotStoreError || error instanceof ProfileStoreError || error instanceof FinanceStoreError) {
      return { status: "error", code: "store" };
    }
    throw error;
  }
}
