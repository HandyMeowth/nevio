import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const retaRatesSubject = "reta.rates";

const consultedOn = "2026-12-02";

const sources = [
  {
    title: "Bases and rates 2026",
    publisher: "Seguridad Social",
    url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/10777/36537",
    consultedOn,
  },
  {
    title: "Orden PJC/297/2026 (2026 contribution rules)",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Each rate is an integer number of hundredths of a percent. 28.30% is 2830. */
export type RetaRatesValue = {
  commonContingenciesHundredths: number;
  professionalContingenciesHundredths: number;
  cessationOfActivityHundredths: number;
  vocationalTrainingHundredths: number;
  intergenerationalEquityHundredths: number;
};

export const retaRates2026: TaxRule<RetaRatesValue> = {
  id: "es.reta.rates.2026",
  jurisdiction: "ES",
  subject: retaRatesSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    commonContingenciesHundredths: 2_830,
    professionalContingenciesHundredths: 130,
    cessationOfActivityHundredths: 90,
    vocationalTrainingHundredths: 10,
    intergenerationalEquityHundredths: 90,
  },
  sources,
  assumptions: [
    "The five 2026 rates are stored separately. Their total is calculated and is not a figure copied from the page.",
    "The monthly contribution is the chosen base times that total, rounded to the cent, half up.",
  ],
  status: "reviewed",
};

export const retaRatesRegistry = createRuleRegistry([retaRates2026]);
