"use server";

import { revalidatePath } from "next/cache";
import {
  annualEntriesSchema,
  entriesAreCoherent,
  type AnnualEntries,
  type AnnualEntriesFormState,
} from "@/features/profile/annual-entries";
import { saveAnnualEntries } from "@/features/profile/services/annual-entries-store";
import { ProfileStoreError } from "@/features/profile/services/store";
import { parseAmount } from "@/features/finance/csv/amount";
import { getSessionContext } from "@/lib/auth/session";

const fiscalYear = 2026;

/**
 * An empty field means "not stated", which the estimate reports rather than treating as zero.
 * Amounts are read with the same parser the CSV import and the Modelo 130 form use, so a Spanish
 * "1.234,56" is understood exactly as it is typed.
 */
function amount(
  formData: FormData,
  name: string,
  fieldErrors: Record<string, string>,
  options: { allowNegative?: boolean } = {},
): number | null {
  const raw = formData.get(name);
  if (typeof raw !== "string" || raw.trim() === "") {
    return null;
  }
  const parsed = parseAmount(raw);
  if (!parsed.ok) {
    fieldErrors[name] = "Enter an amount, for example 1.234,56.";
    return null;
  }
  if (parsed.minor < 0 && !options.allowNegative) {
    fieldErrors[name] = "Enter zero or a positive amount.";
    return null;
  }
  return parsed.minor;
}

export async function saveAnnualEntriesAction(
  _state: AnnualEntriesFormState,
  formData: FormData,
): Promise<AnnualEntriesFormState> {
  const context = await getSessionContext();
  if (!context) {
    return { status: "error", message: "Sign in to change this.", fieldErrors: {} };
  }

  const fieldErrors: Record<string, string> = {};
  const entries: AnnualEntries = {
    fiscalYear,
    instalmentsMinor: amount(formData, "instalmentsMinor", fieldErrors),
    employmentNetMinor: amount(formData, "employmentNetMinor", fieldErrors),
    employmentGrossMinor: amount(formData, "employmentGrossMinor", fieldErrors),
    employmentWithholdingsMinor: amount(formData, "employmentWithholdingsMinor", fieldErrors),
    savingsBaseMinor: amount(formData, "savingsBaseMinor", fieldErrors),
    savingsWithholdingsMinor: amount(formData, "savingsWithholdingsMinor", fieldErrors),
    rentalNetMinor: amount(formData, "rentalNetMinor", fieldErrors, { allowNegative: true }),
    donationsMinor: amount(formData, "donationsMinor", fieldErrors),
    donationsRecurring: formData.get("donationsRecurring") === "yes",
    familyCreditsMinor: amount(formData, "familyCreditsMinor", fieldErrors),
    regionalCreditsMinor: amount(formData, "regionalCreditsMinor", fieldErrors),
    spouseGeneralBaseMinor: amount(formData, "spouseGeneralBaseMinor", fieldErrors),
    spouseSavingsBaseMinor: amount(formData, "spouseSavingsBaseMinor", fieldErrors),
    spouseWithholdingsMinor: amount(formData, "spouseWithholdingsMinor", fieldErrors),
  };
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: "Check the highlighted fields.", fieldErrors };
  }

  const parsed = annualEntriesSchema.safeParse(entries);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path.map(String).join(".") || "form";
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Check the highlighted fields.", fieldErrors };
  }

  if (!entriesAreCoherent(entries)) {
    // Withholdings with no income behind them would show as a refund NEVIO cannot justify.
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: {
        employmentNetMinor:
          entries.employmentWithholdingsMinor !== null && entries.employmentNetMinor === null
            ? "Enter the income these withholdings were taken from."
            : "",
        savingsBaseMinor:
          entries.savingsWithholdingsMinor !== null && entries.savingsBaseMinor === null
            ? "Enter the savings income these withholdings were taken from."
            : "",
      },
    };
  }

  try {
    await saveAnnualEntries(context.supabase, context.user.id, entries);
  } catch (error) {
    const message =
      error instanceof ProfileStoreError ? error.message : "Your yearly figures could not be saved.";
    return { status: "error", message, fieldErrors: {} };
  }

  revalidatePath("/taxes");
  revalidatePath("/overview");
  return { status: "success", message: "Saved.", fieldErrors: {} };
}
