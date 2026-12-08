import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { emptyAnnualEntries, type AnnualEntries } from "@/features/profile/annual-entries";
import { ProfileStoreError } from "@/features/profile/services/store";

// PostgREST returns bigint as a JSON number here; the amounts stay far inside the safe range.
const rowSchema = z.object({
  fiscal_year: z.number().int(),
  instalments_minor: z.number().int().nullable(),
  employment_net_minor: z.number().int().nullable(),
  employment_withholdings_minor: z.number().int().nullable(),
  savings_base_minor: z.number().int().nullable(),
  savings_withholdings_minor: z.number().int().nullable(),
  rental_net_minor: z.number().int().nullable().optional(),
  donations_minor: z.number().int().nullable().optional(),
  donations_recurring: z.boolean().nullable().optional(),
  family_credits_minor: z.number().int().nullable().optional(),
  regional_credits_minor: z.number().int().nullable().optional(),
  spouse_general_base_minor: z.number().int().nullable().optional(),
  spouse_savings_base_minor: z.number().int().nullable().optional(),
  spouse_withholdings_minor: z.number().int().nullable().optional(),
  employment_gross_minor: z.number().int().nullable().optional(),
});

const baseColumns =
  "fiscal_year, instalments_minor, employment_net_minor, employment_withholdings_minor, savings_base_minor, savings_withholdings_minor";
// Added by the 20261207210000 migration. Until it is applied, NEVIO reads and saves the base columns only.
const extraColumns =
  "rental_net_minor, donations_minor, donations_recurring, family_credits_minor, regional_credits_minor, spouse_general_base_minor, spouse_savings_base_minor, spouse_withholdings_minor";

// Added by the 20261208100000 migration, read and saved apart so the credits keep working without it.
const grossColumn = "employment_gross_minor";

function missingGrossColumn(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && (error.code === "42703" || error.code === "PGRST204") && /employment_gross/.test(error.message ?? ""));
}

/** Postgres "undefined column": the credits migration is not applied yet. */
function missingExtraColumns(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && (error.code === "42703" || error.code === "PGRST204" || /rental_net|donations|credits_minor|spouse_/.test(error.message ?? "")));
}

export const annualExtrasMissingMessage = "These figures can be saved once the yearly credits migration is applied.";

function assertNoError(error: { code?: string; message: string } | null) {
  if (!error) {
    return;
  }
  if (error.code === "42703" || error.code === "42P01" || error.code === "PGRST204" || error.code === "PGRST205") {
    throw new ProfileStoreError(
      "The database does not have the yearly figures table yet. Apply the annual tax entries migration.",
    );
  }
  if (error.code === "42501" || error.code === "PGRST301") {
    throw new ProfileStoreError("You do not have permission to change this record.");
  }
  throw new ProfileStoreError("Your yearly figures could not be saved.");
}

/** The figures stated for a year, or an empty set when the user has stated none. */
export async function readAnnualEntries(
  supabase: SupabaseClient,
  userId: string,
  fiscalYear: number,
): Promise<AnnualEntries> {
  const read = (columns: string) =>
    supabase.from("annual_tax_entries").select(columns).eq("user_id", userId).eq("fiscal_year", fiscalYear).maybeSingle();
  let result = await read(`${baseColumns}, ${extraColumns}, ${grossColumn}`);
  if (missingGrossColumn(result.error)) {
    result = await read(`${baseColumns}, ${extraColumns}`);
  }
  if (missingExtraColumns(result.error)) {
    result = await read(baseColumns);
  }
  assertNoError(result.error);
  if (!result.data) {
    return emptyAnnualEntries(fiscalYear);
  }
  const row = rowSchema.parse(result.data);
  return {
    fiscalYear: row.fiscal_year,
    instalmentsMinor: row.instalments_minor,
    employmentNetMinor: row.employment_net_minor,
    employmentWithholdingsMinor: row.employment_withholdings_minor,
    savingsBaseMinor: row.savings_base_minor,
    savingsWithholdingsMinor: row.savings_withholdings_minor,
    rentalNetMinor: row.rental_net_minor ?? null,
    donationsMinor: row.donations_minor ?? null,
    donationsRecurring: row.donations_recurring ?? false,
    familyCreditsMinor: row.family_credits_minor ?? null,
    regionalCreditsMinor: row.regional_credits_minor ?? null,
    spouseGeneralBaseMinor: row.spouse_general_base_minor ?? null,
    spouseSavingsBaseMinor: row.spouse_savings_base_minor ?? null,
    spouseWithholdingsMinor: row.spouse_withholdings_minor ?? null,
    employmentGrossMinor: row.employment_gross_minor ?? null,
  };
}

/** One row per user and year, replaced as a whole: the form sends the year as it now stands. */
export async function saveAnnualEntries(
  supabase: SupabaseClient,
  userId: string,
  entries: AnnualEntries,
) {
  const base = {
    user_id: userId,
    fiscal_year: entries.fiscalYear,
    instalments_minor: entries.instalmentsMinor,
    employment_net_minor: entries.employmentNetMinor,
    employment_withholdings_minor: entries.employmentWithholdingsMinor,
    savings_base_minor: entries.savingsBaseMinor,
    savings_withholdings_minor: entries.savingsWithholdingsMinor,
    updated_at: new Date().toISOString(),
  };
  const extras = {
    rental_net_minor: entries.rentalNetMinor,
    donations_minor: entries.donationsMinor,
    donations_recurring: entries.donationsRecurring,
    family_credits_minor: entries.familyCreditsMinor,
    regional_credits_minor: entries.regionalCreditsMinor,
    spouse_general_base_minor: entries.spouseGeneralBaseMinor,
    spouse_savings_base_minor: entries.spouseSavingsBaseMinor,
    spouse_withholdings_minor: entries.spouseWithholdingsMinor,
  };
  let saved = await supabase.from("annual_tax_entries").upsert({ ...base, ...extras, employment_gross_minor: entries.employmentGrossMinor }, { onConflict: "user_id,fiscal_year" });
  if (missingGrossColumn(saved.error)) {
    // The gross column is not there yet: everything else is saved, the gross pay waits for it.
    saved = await supabase.from("annual_tax_entries").upsert({ ...base, ...extras }, { onConflict: "user_id,fiscal_year" });
  }
  if (missingExtraColumns(saved.error)) {
    const fallback = await supabase.from("annual_tax_entries").upsert(base, { onConflict: "user_id,fiscal_year" });
    assertNoError(fallback.error);
    const statedExtra = Object.entries(extras).some(([key, value]) => (key === "donations_recurring" ? value === true : value !== null));
    if (statedExtra) {
      throw new ProfileStoreError(annualExtrasMissingMessage);
    }
    return;
  }
  assertNoError(saved.error);
}
