import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const vatRatesSubject = "vat.rates";
export const professionalWithholdingSubject = "irpf.professional-withholding";

const consultedOn = "2026-12-02";

const vatSources = [
  {
    title: "VAT rates 2026",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/IVA_reperc/Tipos_IVA_2026_26_02_2026.pdf",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

const withholdingSources = [
  {
    title: "Withholding rates table 2026",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/CUADRO_TIPOS_RETENCION_IRPF_2026.pdf",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Whole percentages. The keys are the values stored on a transaction. */
export type VatRatesValue = {
  rate_21: number;
  rate_10: number;
  rate_4: number;
  no_vat: number;
};

export const vatRates2026: TaxRule<VatRatesValue> = {
  id: "es.vat.rates.2026",
  jurisdiction: "ES",
  subject: vatRatesSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { rate_21: 21, rate_10: 10, rate_4: 4, no_vat: 0 },
  sources: vatSources,
  assumptions: [
    "General 21%, reduced 10%, super-reduced 4%. The user states the rate of each movement. NEVIO does not decide which rate applies to a good or a service.",
    "\"No VAT\" covers exempt operations and operations outside Spanish VAT. It is not the 0% rate, which is not offered.",
    "The temporary 2026 energy rates are not modeled. The user states the rate printed on the invoice.",
  ],
  status: "reviewed",
};

export type ProfessionalWithholdingValue = {
  allowedPercents: readonly number[];
};

export const professionalWithholding2026: TaxRule<ProfessionalWithholdingValue> = {
  id: "es.irpf.professional-withholding.2026",
  jurisdiction: "ES",
  subject: professionalWithholdingSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { allowedPercents: [0, 7, 15] },
  sources: withholdingSources,
  assumptions: [
    "Professional activities: 15% in general, 7% in the year the activity starts and the two following years. 0 means the client withheld nothing.",
    "The user states the percentage printed on the invoice. NEVIO does not decide which one applies.",
    "Other withholding percentages are not offered.",
  ],
  status: "reviewed",
};

// 2027: the rates are set by permanent law, not by a yearly text. No change for 2027 was
// published by 7 December 2026, so the same values carry on, each with its legal basis.
const checked2027 = "2026-12-07";

export const vatRates2027: TaxRule<VatRatesValue> = {
  ...vatRates2026,
  id: "es.vat.rates.2027",
  version: checked2027,
  validFrom: "2027-01-01",
  validTo: "2027-12-31",
  sources: [
    { title: "Ley 37/1992 del IVA, artículos 90 y 91 (tipos impositivos)", publisher: "BOE", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1992-28740", consultedOn: checked2027 },
    ...vatSources,
  ],
  assumptions: [
    ...vatRates2026.assumptions.filter((line) => !line.startsWith("The temporary 2026")),
    "No change to the rates for 2027 was published by 7 December 2026. NEVIO checks the BOE again in January 2027.",
  ],
};

export const professionalWithholding2027: TaxRule<ProfessionalWithholdingValue> = {
  ...professionalWithholding2026,
  id: "es.irpf.professional-withholding.2027",
  version: checked2027,
  validFrom: "2027-01-01",
  validTo: "2027-12-31",
  sources: [
    { title: "Reglamento del IRPF, artículo 95.1 (retención de actividades profesionales)", publisher: "BOE", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820", consultedOn: checked2027 },
    ...withholdingSources,
  ],
  assumptions: [
    ...professionalWithholding2026.assumptions,
    "No change to these percentages for 2027 was published by 7 December 2026. NEVIO checks the BOE again in January 2027.",
  ],
};

export const vatRatesRegistry = createRuleRegistry([vatRates2026, vatRates2027]);
export const professionalWithholdingRegistry = createRuleRegistry([professionalWithholding2026, professionalWithholding2027]);
