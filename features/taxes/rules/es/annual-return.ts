import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const annualReturnSubject = "irpf.annual-return";

const consultedOn = "2026-12-03";

const sources = [
  {
    title: "Manual de actividades económicas, 3.8 Declaración anual de Renta",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/3-impuesto-sobre-renta-personas-fisicas/3_8-declaracion-anual-renta.html",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Who must file the yearly income tax return. NEVIO states it and prepares the figures of the activity. It computes no tax. */
export type AnnualReturnValue = {
  form: string;
  /** The last filing period published by the tax agency, for reference. */
  lastCampaign: { fiscalYear: number; from: string; to: string };
};

export const annualReturn2026: TaxRule<AnnualReturnValue> = {
  id: "es.irpf.annual-return.2026",
  jurisdiction: "ES",
  subject: annualReturnSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { form: "D-100", lastCampaign: { fiscalYear: 2025, from: "2026-04-08", to: "2026-06-30" } },
  sources,
  assumptions: [
    "Since 2023, anyone registered as self-employed (RETA) at any time in the year must file the yearly income tax return, whatever the amount of their income.",
    "The return is filed with form D-100. The return for 2025 was filed from 8 April to 30 June 2026. The dates for the 2026 return are not published yet.",
    "NEVIO adds up the figures of the activity that you recorded. It computes no tax for the yearly return and does not know your other income, your family situation or your deductions.",
  ],
  status: "reviewed",
};

export const annualReturnRegistry = createRuleRegistry([annualReturn2026]);
