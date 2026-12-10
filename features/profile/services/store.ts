import "server-only";

import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { OnboardingWritePlan, ProfileWrite } from "@/features/profile/schema";
import type { AccountBusiness, AccountEmployment, AccountProfile, AccountSnapshot } from "@/features/profile/account";
import { readOwnedRows } from "@/features/profile/ownership";

const profileRowSchema = z.object({
  id: z.string().uuid(),
  display_name: z.string(),
  preferred_language: z.enum(["en", "es", "fr"]),
  country_of_residence: z.string(),
  tax_jurisdiction: z.string(),
  currency: z.string(),
  timezone: z.string(),
  onboarding_completed_at: z.string().nullable(),
  deletion_requested_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

const employmentRowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  employer_name: z.string().nullable(),
  employment_type: z.literal("salaried"),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  gross_annual_income: z.string().nullable(),
  currency: z.string(),
  is_current: z.boolean(),
});

const businessRowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  jurisdiction_code: z.string(),
  activity_type: z.literal("self_employed"),
  business_name: z.string().nullable(),
  activity_description: z.string(),
  registration_status: z.enum(["not_registered", "registered", "ended", "unknown"]),
  registration_start_date: z.string().nullable(),
  registration_end_date: z.string().nullable(),
  vat_registered: z.boolean().nullable(),
  tax_regime: z.enum(["direct", "modules", "unknown"]).nullish(),
  vat_regime: z.enum(["general", "recargo_equivalencia", "simplificado", "agricultura", "other", "unknown"]).nullish(),
  currency: z.string(),
  is_current: z.boolean(),
});

export class ProfileStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProfileStoreError";
  }
}

function publicWriteError(error: { code?: string }): ProfileStoreError {
  if (error.code === "42P01" || error.code === "PGRST205") {
    return new ProfileStoreError(
      "The development database is missing the profile tables. Apply the Sprint 2 migration to the development Supabase project.",
    );
  }
  if (error.code === "42501" || error.code === "PGRST301") {
    return new ProfileStoreError("You do not have permission to change this record.");
  }
  return new ProfileStoreError("The profile could not be saved.");
}

function assertNoError(error: { code?: string; message: string } | null) {
  if (error) {
    throw publicWriteError(error);
  }
}

async function replaceEmployment(supabase: SupabaseClient, userId: string, employment: OnboardingWritePlan["employment"]) {
  const deleted = await supabase.from("employment_records").delete().eq("user_id", userId);
  assertNoError(deleted.error);
  if (!employment) {
    return;
  }
  const inserted = await supabase.from("employment_records").insert({
    user_id: userId,
    employer_name: employment.employerName,
    employment_type: "salaried",
    start_date: employment.startDate,
    end_date: null,
    gross_annual_income: employment.grossAnnualIncome,
    currency: employment.currency,
    is_current: true,
  });
  assertNoError(inserted.error);
}

async function replaceBusiness(supabase: SupabaseClient, userId: string, business: OnboardingWritePlan["business"]) {
  const deleted = await supabase.from("business_activities").delete().eq("user_id", userId);
  assertNoError(deleted.error);
  if (!business) {
    return;
  }
  const inserted = await supabase.from("business_activities").insert({
    user_id: userId,
    jurisdiction_code: business.jurisdictionCode,
    activity_type: "self_employed",
    business_name: business.businessName,
    activity_description: business.activityDescription,
    registration_status: business.registrationStatus,
    registration_start_date: business.registrationStartDate,
    registration_end_date: null,
    vat_registered: business.vatRegistered,
    tax_regime: business.taxRegime,
    vat_regime: business.vatRegime,
    currency: business.currency,
    is_current: true,
  });
  assertNoError(inserted.error);
}

export async function saveOnboardingPlan(supabase: SupabaseClient, plan: OnboardingWritePlan) {
  const userId = plan.profile.id;
  const saved = await supabase.from("profiles").upsert(
    {
      id: userId,
      display_name: plan.profile.displayName,
      preferred_language: plan.profile.preferredLanguage,
      country_of_residence: plan.profile.countryOfResidence,
      tax_jurisdiction: plan.profile.taxJurisdiction,
      currency: plan.profile.currency,
      timezone: plan.profile.timezone,
    },
    { onConflict: "id" },
  );
  assertNoError(saved.error);
  await replaceEmployment(supabase, userId, plan.employment);
  await replaceBusiness(supabase, userId, plan.business);
  const completed = await supabase.from("profiles").update({ onboarding_completed_at: new Date().toISOString() }).eq("id", userId);
  assertNoError(completed.error);
}

export async function saveSituation(
  supabase: SupabaseClient,
  userId: string,
  plan: Pick<OnboardingWritePlan, "employment" | "business">,
) {
  await replaceEmployment(supabase, userId, plan.employment);
  await replaceBusiness(supabase, userId, plan.business);
}

export async function saveProfileFields(supabase: SupabaseClient, profile: ProfileWrite) {
  const saved = await supabase
    .from("profiles")
    .update({
      display_name: profile.displayName,
      preferred_language: profile.preferredLanguage,
      country_of_residence: profile.countryOfResidence,
      tax_jurisdiction: profile.taxJurisdiction,
      currency: profile.currency,
      timezone: profile.timezone,
    })
    .eq("id", profile.id);
  assertNoError(saved.error);
}

export async function readAccountSnapshot(supabase: SupabaseClient, userId: string): Promise<AccountSnapshot | null> {
  const profileResult = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  assertNoError(profileResult.error);
  if (!profileResult.data) {
    return null;
  }
  const profileRow = profileRowSchema.parse(profileResult.data);
  const visibleProfiles = readOwnedRows({ userId }, [{ ...profileRow, ownerId: profileRow.id }]);
  if (visibleProfiles.length !== 1) {
    return null;
  }

  const employmentResult = await supabase
    .from("employment_records")
    // numeric is cast to text: PostgREST otherwise returns a JSON number and the row fails validation.
    .select("id, user_id, employer_name, employment_type, start_date, end_date, gross_annual_income::text, currency, is_current")
    .eq("user_id", userId);
  assertNoError(employmentResult.error);
  const businessResult = await supabase.from("business_activities").select("*").eq("user_id", userId);
  assertNoError(businessResult.error);

  const employmentRows = z.array(employmentRowSchema).parse(employmentResult.data ?? []);
  const businessRows = z.array(businessRowSchema).parse(businessResult.data ?? []);
  const employment = readOwnedRows(
    { userId },
    employmentRows.map((row) => ({ ...row, ownerId: row.user_id })),
  ).find((row) => row.is_current);
  const business = readOwnedRows(
    { userId },
    businessRows.map((row) => ({ ...row, ownerId: row.user_id })),
  ).find((row) => row.is_current);

  const profile: AccountProfile = {
    id: profileRow.id,
    displayName: profileRow.display_name,
    preferredLanguage: profileRow.preferred_language,
    countryOfResidence: profileRow.country_of_residence,
    taxJurisdiction: profileRow.tax_jurisdiction,
    currency: profileRow.currency,
    timezone: profileRow.timezone,
    onboardingCompletedAt: profileRow.onboarding_completed_at,
    deletionRequestedAt: profileRow.deletion_requested_at ?? null,
  };

  return {
    profile,
    employment: employment ? toEmployment(employment) : null,
    business: business ? toBusiness(business) : null,
  };
}

function toEmployment(row: z.infer<typeof employmentRowSchema>): AccountEmployment {
  return {
    id: row.id,
    userId: row.user_id,
    employerName: row.employer_name,
    startDate: row.start_date,
    grossAnnualIncome: row.gross_annual_income,
    currency: row.currency,
    isCurrent: row.is_current,
  };
}

function toBusiness(row: z.infer<typeof businessRowSchema>): AccountBusiness {
  return {
    id: row.id,
    userId: row.user_id,
    jurisdictionCode: row.jurisdiction_code,
    businessName: row.business_name,
    activityDescription: row.activity_description,
    registrationStatus: row.registration_status,
    registrationStartDate: row.registration_start_date,
    vatRegistered: row.vat_registered,
    taxRegime: row.tax_regime ?? null,
    vatRegime: row.vat_regime ?? null,
    currency: row.currency,
    isCurrent: row.is_current,
  };
}
