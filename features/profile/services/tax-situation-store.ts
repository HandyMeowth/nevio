import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ProfileStoreError } from "@/features/profile/services/store";
import type { TaxSituationWrite } from "@/features/profile/tax-situation";
import { isCommunityId, type CommunityId } from "@/features/taxes/communities";
import type { StoredMember, StoredTaxpayer } from "@/features/taxes/household";

const disability = z.enum(["none", "standard", "severe"]);

const profileRowSchema = z.object({
  autonomous_community: z.string().nullable(),
  birth_year: z.number().int().nullable(),
  disability: disability,
  needs_assistance: z.boolean(),
  simplified_modality: z.boolean().nullable(),
});

const memberRowSchema = z.object({
  id: z.string(),
  relation: z.enum(["descendant", "ascendant"]),
  birth_year: z.number().int().nullable(),
  shared: z.boolean(),
  disability: disability,
  needs_assistance: z.boolean(),
});

export type StoredTaxSituation = {
  community: CommunityId | null;
  /** Null when the user has not been asked which modality their activity falls under. */
  simplifiedModality: boolean | null;
  taxpayer: StoredTaxpayer;
  members: readonly StoredMember[];
};

function assertNoError(error: { code?: string; message: string } | null) {
  if (!error) {
    return;
  }
  if (error.code === "42703" || error.code === "42P01" || error.code === "PGRST204" || error.code === "PGRST205") {
    throw new ProfileStoreError(
      "The database does not have the household tables yet. Apply the household and community migration.",
    );
  }
  if (error.code === "42501" || error.code === "PGRST301") {
    throw new ProfileStoreError("You do not have permission to change this record.");
  }
  throw new ProfileStoreError("Your tax situation could not be saved.");
}

export async function readTaxSituation(
  supabase: SupabaseClient,
  userId: string,
): Promise<StoredTaxSituation | null> {
  const profileResult = await supabase
    .from("profiles")
    .select("autonomous_community, birth_year, disability, needs_assistance, simplified_modality")
    .eq("id", userId)
    .maybeSingle();
  assertNoError(profileResult.error);
  if (!profileResult.data) {
    return null;
  }
  const profile = profileRowSchema.parse(profileResult.data);

  const membersResult = await supabase
    .from("household_members")
    .select("id, relation, birth_year, shared, disability, needs_assistance")
    .eq("user_id", userId);
  assertNoError(membersResult.error);

  const community = profile.autonomous_community;
  return {
    community: community !== null && isCommunityId(community) ? community : null,
    simplifiedModality: profile.simplified_modality,
    taxpayer: {
      birthYear: profile.birth_year,
      disability: profile.disability,
      needsAssistance: profile.needs_assistance,
    },
    members: (membersResult.data ?? []).map((row) => {
      const member = memberRowSchema.parse(row);
      return {
        relation: member.relation,
        birthYear: member.birth_year,
        shared: member.shared,
        disability: member.disability,
        needsAssistance: member.needs_assistance,
      };
    }),
  };
}

/**
 * Replaces the dependants rather than merging them: the form sends the household as it stands,
 * and a dependant the user removed must disappear. The profile fields are updated in place.
 */
export async function saveTaxSituation(supabase: SupabaseClient, plan: TaxSituationWrite) {
  const updated = await supabase
    .from("profiles")
    .update({
      autonomous_community: plan.profile.autonomousCommunity,
      birth_year: plan.profile.birthYear,
      disability: plan.profile.disability,
      needs_assistance: plan.profile.needsAssistance,
      simplified_modality: plan.profile.simplifiedModality,
    })
    .eq("id", plan.userId);
  assertNoError(updated.error);

  const removed = await supabase.from("household_members").delete().eq("user_id", plan.userId);
  assertNoError(removed.error);

  if (plan.members.length === 0) {
    return;
  }
  const inserted = await supabase.from("household_members").insert(
    plan.members.map((member) => ({
      user_id: plan.userId,
      relation: member.relation,
      birth_year: member.birthYear,
      shared: member.shared,
      disability: member.disability,
      needs_assistance: member.needsAssistance,
    })),
  );
  assertNoError(inserted.error);
}
