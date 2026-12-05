import { z } from "zod";
import { communities, isForalTerritory, type CommunityId } from "@/features/taxes/communities";
import type { StoredMember, StoredTaxpayer } from "@/features/taxes/household";

export const foralTerritoryMessage =
  "The Basque Country and Navarre raise their own income tax, which NEVIO does not cover.";

const communitySchema = z
  .string()
  .trim()
  .toUpperCase()
  .superRefine((value, ctx) => {
    if (isForalTerritory(value)) {
      // Said plainly rather than hidden behind "invalid value": the user is not at fault.
      ctx.addIssue({ code: "custom", message: foralTerritoryMessage });
      return;
    }
    if (!communities.some((community) => community.id === value)) {
      ctx.addIssue({ code: "custom", message: "Select the community you live in." });
    }
  })
  .transform((value) => value as CommunityId);

const birthYearSchema = z
  .number()
  .int()
  .min(1900, "Check the year of birth.")
  .max(2100, "Check the year of birth.");

const disabilitySchema = z.enum(["none", "standard", "severe"]);

const memberSchema = z.object({
  relation: z.enum(["descendant", "ascendant"]),
  birthYear: birthYearSchema.nullable().default(null),
  shared: z.boolean().default(false),
  disability: disabilitySchema.default("none"),
  needsAssistance: z.boolean().default(false),
});

/**
 * What the yearly estimate needs about the person. Everything is optional: a taxpayer with no
 * dependants and no disability answers the community and their year of birth, and nothing else.
 */
export const taxSituationSchema = z.object({
  autonomousCommunity: communitySchema.nullable().default(null),
  birthYear: birthYearSchema.nullable().default(null),
  disability: disabilitySchema.default("none"),
  needsAssistance: z.boolean().default(false),
  /**
   * Estimación directa simplificada, which carries the flat item for hard-to-document expenses.
   * Null means not asked yet: NEVIO assumes it, because the law does, and says so.
   */
  simplifiedModality: z.boolean().nullable().default(null),
  // A ceiling that no real household reaches, so a broken form cannot write thousands of rows.
  members: z.array(memberSchema).max(20, "That is more dependants than NEVIO can record.").default([]),
});

export type TaxSituation = z.infer<typeof taxSituationSchema>;

/**
 * The state the form screen reads back. It lives here rather than beside the action because a
 * "use server" file may only export async functions: exporting this object from there breaks the
 * whole screen at runtime, even if nothing imports it.
 */
export type TaxSituationFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Record<string, string>;
};

export const taxSituationIdleState: TaxSituationFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

export type TaxSituationWrite = {
  userId: string;
  profile: {
    autonomousCommunity: CommunityId | null;
    birthYear: number | null;
    disability: StoredTaxpayer["disability"];
    needsAssistance: boolean;
    simplifiedModality: boolean | null;
  };
  members: readonly StoredMember[];
};

/** A year of birth in the future is a typo, whatever the schema's outer bound allows. */
export function birthYearIsPlausible(birthYear: number | null, currentYear: number): boolean {
  return birthYear === null || (birthYear >= 1900 && birthYear <= currentYear);
}

export function planTaxSituationWrite(userId: string, situation: TaxSituation): TaxSituationWrite {
  return {
    userId,
    profile: {
      autonomousCommunity: situation.autonomousCommunity,
      birthYear: situation.birthYear,
      disability: situation.disability,
      needsAssistance: situation.needsAssistance,
      simplifiedModality: situation.simplifiedModality,
    },
    members: situation.members.map((member) => ({
      relation: member.relation,
      birthYear: member.birthYear,
      shared: member.shared,
      disability: member.disability,
      needsAssistance: member.needsAssistance,
    })),
  };
}
