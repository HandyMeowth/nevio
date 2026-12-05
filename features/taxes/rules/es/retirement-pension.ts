import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const retirementPensionSubject = "ss.retirement-pension";

const consultedOn = "2026-12-05";

const sources = [
  {
    title: "Texto refundido de la Ley General de la Seguridad Social, artículos 205, 209 y 210, y disposiciones transitorias séptima, octava y novena",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724",
    consultedOn,
  },
  {
    title: "Pensión de jubilación: información general",
    publisher: "Seguridad Social",
    url: "https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/44539/45370",
    consultedOn,
  },
  {
    title: "Real Decreto 241/2026: cuantía máxima de las pensiones de 2026",
    publisher: "BOE",
    url: "https://www.boe.es/eli/es/rd/2026/03/25/241",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Months are counts of months; percentages are hundredths of a percent, 0,21% is 21. */
export type RetirementPensionValue = {
  minimumMonths: number;
  basePercentHundredths: number;
  firstStepMonths: number;
  firstStepHundredths: number;
  laterHundredths: number;
  /** The base reguladora: the last 300 monthly bases divided by 350. Paid 14 times a year. */
  regulatoryMonths: number;
  regulatoryDivisor: number;
  /** 65 with 38 years and 3 months contributed, otherwise 66 years and 10 months. */
  earlyAgeMonths: number;
  earlyAgeContributedMonths: number;
  ordinaryAgeMonths: number;
  maximumPensionMinor: number;
};

export const retirementPension2026: TaxRule<RetirementPensionValue> = {
  id: "es.ss.retirement-pension.2026",
  jurisdiction: "ES",
  subject: retirementPensionSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    minimumMonths: 180,
    basePercentHundredths: 5_000,
    firstStepMonths: 49,
    firstStepHundredths: 21,
    laterHundredths: 19,
    regulatoryMonths: 300,
    regulatoryDivisor: 350,
    earlyAgeMonths: 780,
    earlyAgeContributedMonths: 459,
    ordinaryAgeMonths: 802,
    maximumPensionMinor: 335_960,
  },
  sources,
  assumptions: [
    "The 2026 rules are applied to a retirement that may be decades away. The age, the years for 100% and the formula keep changing by law until 2027 and may change again.",
    "Since 2026 the Seguridad Social also computes the base on the best 302 of the last 304 months and keeps the better of both. NEVIO uses the 25-year formula, which is never the more favourable one.",
    "The base is assumed constant and in today's euros: no inflation, no revaluation, no gaps.",
    "The minimum-pension top-up (complemento a mínimos), the gender-gap supplement and early or delayed retirement are not modelled.",
  ],
  status: "reviewed",
};

export const retirementPensionRegistry = createRuleRegistry([retirementPension2026]);
