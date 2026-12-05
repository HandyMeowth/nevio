import type { PersonalAllowance } from "@/features/taxes/rules/es/irpf-allowances";

/** What the onboarding asks: nothing, a recognised disability, or one of 65 % or more. */
export type DisabilityLevel = "none" | "standard" | "severe";

type Dependant = {
  /** From a 33 % degree; "severe" from 65 %. Left out means none, which is the common case. */
  disability?: DisabilityLevel;
  /** Needs help from another person or has reduced mobility. A 65 % degree implies it. */
  needsAssistance?: boolean;
  /**
   * True when someone else of the same degree also claims this person. The law then splits the
   * amount (art. 61.1ª Ley IRPF), so NEVIO counts half rather than the whole.
   */
  shared?: boolean;
};

export type Descendant = Dependant & {
  /** Under three on 31 December, which raises the amount for that child. */
  underThree?: boolean;
};

export type Ascendant = Dependant & {
  /** Over 75, which raises the amount. */
  over75?: boolean;
};

export type Household = {
  over65?: boolean;
  over75?: boolean;
  disability?: DisabilityLevel;
  needsAssistance?: boolean;
  descendants?: readonly Descendant[];
  ascendants?: readonly Ascendant[];
};

/** Half a cent rounds up, the same way the quota does. */
function half(amountMinor: number): number {
  return Math.floor((amountMinor + 1) / 2);
}

function disabilityAmountMinor(
  person: Dependant,
  standardMinor: number,
  severeMinor: number,
  assistanceMinor: number,
): number {
  const level = person.disability ?? "none";
  if (level === "none") {
    return 0;
  }
  const base = level === "severe" ? severeMinor : standardMinor;
  // A 65 % degree carries the assistance amount on its own; below it, only if help is needed.
  return base + (level === "severe" || person.needsAssistance ? assistanceMinor : 0);
}

/**
 * The mínimo personal y familiar for a household, in cents. An empty household is the common
 * case — one taxpayer, nothing else — and costs the caller nothing to express, so the onboarding
 * can ask a single yes/no and only go further when the answer is yes.
 *
 * Descendants are listed oldest first, as the AEAT does: the law gives a larger amount to the
 * third and fourth child.
 */
export function personalAllowanceMinor(allowance: PersonalAllowance, household: Household = {}): number {
  let total = allowance.taxpayerMinor;
  if (household.over65 || household.over75) {
    total += allowance.over65IncrementMinor;
  }
  if (household.over75) {
    total += allowance.over75IncrementMinor;
  }
  total += disabilityAmountMinor(
    household,
    allowance.disabilityMinor,
    allowance.disabilitySevereMinor,
    allowance.assistanceMinor,
  );

  (household.descendants ?? []).forEach((descendant, index) => {
    const rank = Math.min(index, allowance.descendantMinor.length - 1);
    let amount = allowance.descendantMinor[rank] ?? 0;
    if (descendant.underThree) {
      amount += allowance.underThreeIncrementMinor;
    }
    amount += disabilityAmountMinor(
      descendant,
      allowance.descendantDisabilityMinor,
      allowance.descendantDisabilitySevereMinor,
      allowance.assistanceMinor,
    );
    total += descendant.shared ? half(amount) : amount;
  });

  for (const ascendant of household.ascendants ?? []) {
    let amount = allowance.ascendantMinor;
    if (ascendant.over75) {
      amount += allowance.ascendantOver75IncrementMinor;
    }
    amount += disabilityAmountMinor(
      ascendant,
      allowance.disabilityMinor,
      allowance.disabilitySevereMinor,
      allowance.assistanceMinor,
    );
    total += ascendant.shared ? half(amount) : amount;
  }

  return total;
}

/**
 * The conditions NEVIO takes on trust rather than checking, so a screen can state them.
 * An ascendant only counts when they live with the taxpayer, are over 65 or have a disability,
 * and earn under 8.000 euros a year; a descendant, when they are under 25 or have a disability,
 * live with the taxpayer and earn under 8.000 euros.
 */
export const allowanceAssumptions = ["ascendant-qualifies", "descendant-qualifies"] as const;
