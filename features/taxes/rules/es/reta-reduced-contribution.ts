import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const retaReducedContributionSubject = "reta.reduced-contribution";

const consultedOn = "2026-12-03";

const sources = [
  {
    title: "Reducciones y bonificaciones a la cotización: cuota reducida del artículo 38 ter.1 de la LETA (documento 142496)",
    publisher: "Seguridad Social",
    url: "https://www.seg-social.es/descarga/es/142496",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** The reduced contribution of a first registration. NEVIO states it next to the estimate and does not apply it. */
export type RetaReducedContributionValue = {
  /** In cents, per month. */
  monthlyMinor: number;
  months: number;
  /** Total months when the yearly net income is below the minimum wage (SMI). */
  monthsWhenBelowMinimumWage: number;
};

export const retaReducedContribution2026: TaxRule<RetaReducedContributionValue> = {
  id: "es.reta.reduced-contribution.2026",
  jurisdiction: "ES",
  subject: retaReducedContributionSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { monthlyMinor: 8_000, months: 12, monthsWhenBelowMinimumWage: 24 },
  sources,
  assumptions: [
    "A reduced contribution of 80 EUR a month applies in the first 12 months of a registration as self-employed, and for 24 months when the yearly net income is below the minimum wage (SMI).",
    "NEVIO states this next to the contribution estimate. It does not apply it: the estimate shows the ordinary range.",
    "NEVIO does not check who is entitled to it, how to ask for it, or the amount of the minimum wage. Other amounts that may be added to the 80 EUR are not covered.",
    "The longer periods for people with a disability and for victims of gender violence or terrorism are not covered.",
  ],
  status: "reviewed",
};

export const retaReducedContributionRegistry = createRuleRegistry([retaReducedContribution2026]);
