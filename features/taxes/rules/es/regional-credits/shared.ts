import type { PendingLegalBasis } from "@/features/taxes/rules/types";

export const regionalCreditsSubject = "irpf.regional-credits";

export const regionalCreditsAssumptions = [
  "NEVIO lists every credit the community's page gives and puts a figure only on those it can work out from your age, your children and the home rent you recorded.",
  "Each credit has conditions NEVIO cannot check. Read the official page before you count on it.",
  "The amounts and limits are those of a single return. A joint return has its own.",
] as const;

/** The manual for the 2026 return comes out with the campaign, in spring 2027. Until then the 2025 amounts stand in. */
export const regionalCreditsPending: PendingLegalBasis = {
  reason: "These are the amounts of the 2025 return, from the Agencia Tributaria's 2025 manual. The manual for the 2026 return is not published yet.",
  recheckOn: "2027-03-31",
};
