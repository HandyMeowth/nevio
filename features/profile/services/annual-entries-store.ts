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
});

const columns =
  "fiscal_year, instalments_minor, employment_net_minor, employment_withholdings_minor, savings_base_minor, savings_withholdings_minor";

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
  const result = await supabase
    .from("annual_tax_entries")
    .select(columns)
    .eq("user_id", userId)
    .eq("fiscal_year", fiscalYear)
    .maybeSingle();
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
  };
}

/** One row per user and year, replaced as a whole: the form sends the year as it now stands. */
export async function saveAnnualEntries(
  supabase: SupabaseClient,
  userId: string,
  entries: AnnualEntries,
) {
  const saved = await supabase.from("annual_tax_entries").upsert(
    {
      user_id: userId,
      fiscal_year: entries.fiscalYear,
      instalments_minor: entries.instalmentsMinor,
      employment_net_minor: entries.employmentNetMinor,
      employment_withholdings_minor: entries.employmentWithholdingsMinor,
      savings_base_minor: entries.savingsBaseMinor,
      savings_withholdings_minor: entries.savingsWithholdingsMinor,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,fiscal_year" },
  );
  assertNoError(saved.error);
}
