import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const pensionPlanLimitsSubject = "irpf.pension-plan-limits";

const consultedOn = "2026-12-05";

const sources = [
  {
    title: "Ley 35/2006 del IRPF, artículos 51 y 52",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn,
  },
  {
    title: "Manual práctico de Renta 2025: reducciones de la base imponible general",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c13-determinacion-renta-contribuyente-sujeta-gravamen/reducciones-base-imponible-general/cuadro-resumen-reducciones-base-imponible-general.html",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

export type PensionPlanLimitsValue = {
  /** Any pension plan, individual included: 1.500 EUR a year. */
  generalLimitMinor: number;
  /** On top, only through a self-employed simplified employment plan (PPES) or a sectoral plan: 4.250 EUR. */
  selfEmployedExtraMinor: number;
  /** The reduction never exceeds this share of the net income from work and activities. */
  incomeSharePercent: number;
};

export const pensionPlanLimits2026: TaxRule<PensionPlanLimitsValue> = {
  id: "es.irpf.pension-plan-limits.2026",
  jurisdiction: "ES",
  subject: pensionPlanLimitsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { generalLimitMinor: 150_000, selfEmployedExtraMinor: 425_000, incomeSharePercent: 30 },
  sources,
  assumptions: [
    "The self-employed extra applies only to contributions to a simplified employment plan for the self-employed (PPES), a sectoral plan or the person's own employment plan.",
    "Contributions above the limit can be carried to the next five years. NEVIO does not track that carry-over.",
    "The plan for a spouse and the plans for people with a disability have their own limits and are not modelled.",
  ],
  status: "reviewed",
};

export const pensionPlanLimitsRegistry = createRuleRegistry([pensionPlanLimits2026]);
