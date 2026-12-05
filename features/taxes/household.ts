import type { DisabilityLevel, Household } from "@/features/taxes/personal-allowance";

export type StoredTaxpayer = {
  birthYear: number | null;
  disability: DisabilityLevel;
  needsAssistance: boolean;
};

export type StoredMember = {
  relation: "descendant" | "ascendant";
  birthYear: number | null;
  shared: boolean;
  disability: DisabilityLevel;
  needsAssistance: boolean;
};

/**
 * Age on 31 December, the day the tax is settled on. Everyone has had their birthday by then,
 * so the year alone gives the exact age and nothing has to be updated as the year turns.
 */
function ageAtYearEnd(birthYear: number | null, fiscalYear: number): number | null {
  if (birthYear === null || !Number.isSafeInteger(birthYear)) {
    return null;
  }
  const age = fiscalYear - birthYear;
  return age >= 0 ? age : null;
}

/** Sort key: the earliest birth year first, with an unknown year last and ties left in place. */
function rank(birthYear: number | null): number {
  return birthYear ?? Number.MAX_SAFE_INTEGER;
}

/**
 * The household as the allowance rules read it, from what the profile and the dependants hold.
 *
 * The law says "edad superior a 65 años", so the increment starts at 66, not at 65; and "menor de
 * tres años", so a child counts until the year they turn three. A dependant with no birth year on
 * file simply earns no age-based increment: NEVIO leaves it out rather than assuming one.
 */
export function householdOfRecords(
  taxpayer: StoredTaxpayer,
  members: readonly StoredMember[],
  fiscalYear: number,
): Household {
  const age = ageAtYearEnd(taxpayer.birthYear, fiscalYear);
  const descendants = members
    .filter((member) => member.relation === "descendant")
    // Oldest first: the law pays more for the third and the fourth child, so the order decides
    // which amount each one gets. Anyone with no birth year goes last, in the order given.
    .sort((left, right) => rank(left.birthYear) - rank(right.birthYear))
    .map((member) => {
      const memberAge = ageAtYearEnd(member.birthYear, fiscalYear);
      return {
        underThree: memberAge !== null && memberAge < 3,
        shared: member.shared,
        disability: member.disability,
        needsAssistance: member.needsAssistance,
      };
    });

  const ascendants = members
    .filter((member) => member.relation === "ascendant")
    .map((member) => {
      const memberAge = ageAtYearEnd(member.birthYear, fiscalYear);
      return {
        over75: memberAge !== null && memberAge > 75,
        shared: member.shared,
        disability: member.disability,
        needsAssistance: member.needsAssistance,
      };
    });

  return {
    over65: age !== null && age > 65,
    over75: age !== null && age > 75,
    disability: taxpayer.disability,
    needsAssistance: taxpayer.needsAssistance,
    descendants,
    ascendants,
  };
}
