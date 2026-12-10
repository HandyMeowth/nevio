import type { CommunityId } from "@/features/taxes/communities";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const irpfAllowanceSubject = "irpf.allowance";

const consultedOn = "2026-12-05";

const allowanceSources = [
  {
    title: "Tributación Autonómica. Medidas 2026, capítulo IV: resumen de medidas vigentes en tributos cedidos",
    publisher: "Ministerio de Hacienda, Secretaría General de Financiación Autonómica y Local",
    url: "https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/**
 * The mínimo personal y familiar: the slice of income the tax leaves untouched. It is not an
 * exempt band — the quota charges the whole base and then takes off what this allowance would
 * have borne at the bottom brackets. Amounts are in cents.
 */
export type PersonalAllowance = {
  taxpayerMinor: number;
  /** Added when the taxpayer is over 65. */
  over65IncrementMinor: number;
  /** Added on top of the over-65 increment when the taxpayer is over 75. */
  over75IncrementMinor: number;
  /** Amount for the first, second, third and fourth-or-later descendant. */
  descendantMinor: readonly [number, number, number, number];
  /** Added for each descendant under three. */
  underThreeIncrementMinor: number;
  /** Per ascendant over 65, or of any age with a recognised disability. */
  ascendantMinor: number;
  /** Added for an ascendant over 75. */
  ascendantOver75IncrementMinor: number;
  /** Disability of the taxpayer or of an ascendant, from a 33 % degree. */
  disabilityMinor: number;
  /** The same, from a 65 % degree. */
  disabilitySevereMinor: number;
  /** Disability of a descendant, which La Rioja alone sets apart. */
  descendantDisabilityMinor: number;
  /** The same, from a 65 % degree. */
  descendantDisabilitySevereMinor: number;
  /** Assistance costs, added per person who needs help, has reduced mobility, or reaches 65 %. */
  assistanceMinor: number;
};

export const stateAllowance2026: TaxRule<PersonalAllowance> = {
  id: "es.irpf.allowance.state.2026",
  jurisdiction: "ES",
  subject: irpfAllowanceSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    taxpayerMinor: 555_000,
    over65IncrementMinor: 115_000,
    over75IncrementMinor: 140_000,
    descendantMinor: [240_000, 270_000, 400_000, 450_000],
    underThreeIncrementMinor: 280_000,
    ascendantMinor: 115_000,
    ascendantOver75IncrementMinor: 140_000,
    disabilityMinor: 300_000,
    disabilitySevereMinor: 900_000,
    descendantDisabilityMinor: 300_000,
    descendantDisabilitySevereMinor: 900_000,
    assistanceMinor: 300_000,
  },
  sources: allowanceSources,
  assumptions: [
    "The amounts the state sets for the community half of the tax. Norm: Ley 35/2006, arts. 57 a 61.",
    "The state amounts, which apply in any community that does not set its own.",
    "Confirmed inside the ministry's own document: Asturias and Illes Balears raise state amounts by 10 % and print 6.105, 1.265, 1.540, 2.640, 2.970, 4.400, 4.950, 3.080, 3.300 and 9.900 — exactly these figures times 1,1.",
    "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
    "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
  ],
  status: "reviewed",
};

/**
 * Nine communities set their own amounts for the community half. The rest apply the state ones,
 * which the law supplies where a community is silent.
 */
const communityAllowances: Partial<Record<CommunityId, TaxRule<PersonalAllowance>>> = {
  GA: {
    id: "es.irpf.allowance.ga.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 578_900,
      over65IncrementMinor: 119_900,
      over75IncrementMinor: 146_000,
      descendantMinor: [250_300, 281_600, 417_200, 469_400],
      underThreeIncrementMinor: 292_000,
      ascendantMinor: 119_900,
      ascendantOver75IncrementMinor: 146_000,
      disabilityMinor: 312_900,
      disabilitySevereMinor: 938_700,
      descendantDisabilityMinor: 312_900,
      descendantDisabilitySevereMinor: 938_700,
      assistanceMinor: 312_900,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Galicia sets for the community half of the tax. Norm: art. 4 bis TR aprobado por D.Leg. 1/2011, introducido por art. 2 Ley 7/2022, vigor 2022.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  AN: {
    id: "es.irpf.allowance.an.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 579_000,
      over65IncrementMinor: 120_000,
      over75IncrementMinor: 146_000,
      descendantMinor: [251_000, 282_000, 417_000, 470_000],
      underThreeIncrementMinor: 292_000,
      ascendantMinor: 120_000,
      ascendantOver75IncrementMinor: 146_000,
      disabilityMinor: 313_000,
      disabilitySevereMinor: 939_000,
      descendantDisabilityMinor: 313_000,
      descendantDisabilitySevereMinor: 939_000,
      assistanceMinor: 313_000,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Andalucía sets for the community half of the tax. Norm: art. 23 bis Ley 5/2021, introducido por art. primero.Dos Decreto-ley 7/2022, vigor 2022.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  AS: {
    id: "es.irpf.allowance.as.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 610_500,
      over65IncrementMinor: 126_500,
      over75IncrementMinor: 154_000,
      descendantMinor: [264_000, 297_000, 440_000, 495_000],
      underThreeIncrementMinor: 308_000,
      ascendantMinor: 126_500,
      ascendantOver75IncrementMinor: 154_000,
      disabilityMinor: 330_000,
      disabilitySevereMinor: 990_000,
      descendantDisabilityMinor: 330_000,
      descendantDisabilitySevereMinor: 990_000,
      assistanceMinor: 330_000,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Principado de Asturias sets for the community half of the tax. Norm: arts. 2 bis a 2 quinquies TR aprobado por D.Leg. 2/2014, introducidos por art. único.Dos Ley 3/2025, vigor 2025.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  VC: {
    id: "es.irpf.allowance.vc.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 610_500,
      over65IncrementMinor: 126_500,
      over75IncrementMinor: 154_000,
      descendantMinor: [264_000, 297_000, 440_000, 495_000],
      underThreeIncrementMinor: 308_000,
      ascendantMinor: 126_500,
      ascendantOver75IncrementMinor: 154_000,
      disabilityMinor: 330_000,
      disabilitySevereMinor: 990_000,
      descendantDisabilityMinor: 330_000,
      descendantDisabilitySevereMinor: 990_000,
      assistanceMinor: 330_000,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Comunitat Valenciana sets for the community half of the tax. Norm: art. 2 bis Ley 13/1997, introducido por art. 3 Decreto-ley 14/2022, vigor 28/10/2022.",
      "The Valencian norm adds a condition NEVIO does not check: an ascendant counts only if their yearly income stays under 8.000 euros.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  CN: {
    id: "es.irpf.allowance.cn.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 560_600,
      over65IncrementMinor: 116_200,
      over75IncrementMinor: 141_400,
      descendantMinor: [242_400, 272_700, 404_000, 454_500],
      underThreeIncrementMinor: 282_800,
      ascendantMinor: 116_200,
      ascendantOver75IncrementMinor: 141_400,
      disabilityMinor: 303_000,
      disabilitySevereMinor: 909_000,
      descendantDisabilityMinor: 303_000,
      descendantDisabilitySevereMinor: 909_000,
      assistanceMinor: 303_000,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Canarias sets for the community half of the tax. Norm: art. 18 quater TR aprobado por D.Leg. 1/2009, introducido por DF Décima.Veinticuatro Ley 5/2024, vigor 2024.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  MD: {
    id: "es.irpf.allowance.md.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 595_665,
      over65IncrementMinor: 123_426,
      over75IncrementMinor: 150_258,
      descendantMinor: [257_585, 289_783, 440_000, 495_000],
      underThreeIncrementMinor: 300_516,
      ascendantMinor: 123_426,
      ascendantOver75IncrementMinor: 150_258,
      disabilityMinor: 321_981,
      disabilitySevereMinor: 965_944,
      descendantDisabilityMinor: 321_981,
      descendantDisabilitySevereMinor: 965_944,
      assistanceMinor: 321_981,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Madrid sets for the community half of the tax. Norm: arts. 2 a 2 quater TR aprobado por D.Leg. 1/2010, redacción actual dada por art. único.Dos a Cinco Ley 13/2023.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  IB: {
    id: "es.irpf.allowance.ib.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 555_000,
      over65IncrementMinor: 126_500,
      over75IncrementMinor: 154_000,
      descendantMinor: [240_000, 297_000, 440_000, 495_000],
      underThreeIncrementMinor: 280_000,
      ascendantMinor: 126_500,
      ascendantOver75IncrementMinor: 154_000,
      disabilityMinor: 330_000,
      disabilitySevereMinor: 990_000,
      descendantDisabilityMinor: 330_000,
      descendantDisabilitySevereMinor: 990_000,
      assistanceMinor: 330_000,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts Illes Balears sets for the community half of the tax. Norm: art. 2 TR aprobado por D. Leg. 1/2014, redacción actual dada por art. primero Ley 11/2013.",
      "Illes Balears raises by 10 % only what its norm lists: the over-65 and over-75 increments, the second, third and fourth-or-later descendants, the ascendants and the disability amounts. The general taxpayer amount, the first descendant and the under-three increment keep the state figure.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
  RI: {
    id: "es.irpf.allowance.ri.2026",
    jurisdiction: "ES",
    subject: irpfAllowanceSubject,
    version: consultedOn,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    value: {
      taxpayerMinor: 555_000,
      over65IncrementMinor: 115_000,
      over75IncrementMinor: 140_000,
      descendantMinor: [240_000, 270_000, 400_000, 450_000],
      underThreeIncrementMinor: 280_000,
      ascendantMinor: 115_000,
      ascendantOver75IncrementMinor: 140_000,
      disabilityMinor: 300_000,
      disabilitySevereMinor: 900_000,
      descendantDisabilityMinor: 330_000,
      descendantDisabilitySevereMinor: 990_000,
      assistanceMinor: 300_000,
    },
    sources: allowanceSources,
    assumptions: [
      "The amounts La Rioja sets for the community half of the tax. Norm: art. 31 bis Ley 10/2017, introducido por art. 1.Dos Ley 2/2018, vigor 2018.",
      "La Rioja raises by 10 % only the disability amount for descendants: 3.300 euros, and 9.900 from a 65 % degree. The taxpayer's and the ascendants' amounts, and the assistance amount, stay at the state figures, as its norm says.",
      "A descendant counts in full only when the other parent does not claim the same child; otherwise the amount is halved (art. 61.1ª Ley IRPF).",
      "The assistance amount is added for the taxpayer or a dependant who needs help from another person, has reduced mobility, or reaches a 65 % degree of disability.",
    ],
    status: "reviewed",
  },
};

/** The state allowance and each community's own, for the public list of rules. One subject, so no registry: the community picks the rule. */
export const irpfAllowanceRules2026: readonly TaxRule<PersonalAllowance>[] = [stateAllowance2026, ...Object.values(communityAllowances)];

/** The allowance a taxpayer's community applies, falling back to the state amounts. */
export function allowance2026(community: CommunityId): TaxRule<PersonalAllowance> {
  return communityAllowances[community] ?? stateAllowance2026;
}
