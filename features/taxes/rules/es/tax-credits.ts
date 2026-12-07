import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const taxCreditsSubject = "irpf.tax-credits";

const consultedOn = "2026-12-07";

const sources = [
  {
    title: "Ley 49/2002 de entidades sin fines lucrativos y del mecenazgo, artículo 19",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2002-25039",
    consultedOn,
  },
  {
    title: "Ley 35/2006 del IRPF, artículos 68.3, 69.1, 81, 81 bis y 84",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

export type TaxCreditsValue = {
  donations: {
    /** The first euros of the gifts, at the higher rate. */
    firstTrancheMinor: number;
    firstPercent: number;
    restPercent: number;
    /** On the part above the first tranche, after three years of equal or larger gifts to the same entity. */
    recurringPercent: number;
    /** The gifts counted never exceed this share of the base liquidable. */
    baseLimitPercent: number;
  };
  /** Reduction of the joint return for a married couple (art. 84.2.3º). */
  jointReductionMinor: number;
};

export const taxCredits2026: TaxRule<TaxCreditsValue> = {
  id: "es.irpf.tax-credits.2026",
  jurisdiction: "ES",
  subject: taxCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    donations: { firstTrancheMinor: 25_000, firstPercent: 80, restPercent: 40, recurringPercent: 45, baseLimitPercent: 10 },
    jointReductionMinor: 340_000,
  },
  sources,
  assumptions: [
    "Gifts to entities under Ley 49/2002 give 80% back on the first 250 EUR and 40% on the rest, 45% after three years of equal or larger gifts to the same entity. The gifts counted never exceed 10% of the taxable base.",
    "The credits for donations and the community's own credits can bring the tax down to zero, not below. The state family credits (maternity, large family, disabled dependants) are paid even beyond the tax.",
    "A married couple filing jointly reduces the taxable base by 3,400 EUR, and counts one personal allowance for the couple instead of one each.",
    "Gifts to the activities the budget law names as priority, which carry 5 more points, are not modelled.",
  ],
  status: "reviewed",
};

export const taxCreditsRegistry = createRuleRegistry([taxCredits2026]);
