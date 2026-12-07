import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const newActivityReductionSubject = "irpf.new-activity-reduction";

const consultedOn = "2026-12-07";

const sources: RuleSource[] = [
  {
    title: "Ley 35/2006 del IRPF, artículo 32.3",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn,
  },
  {
    title: "Manual práctico de Renta 2025: reducción del rendimiento neto por inicio de una actividad económica",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/en_gb/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c07-rendimientos-actividades-economicas-estimacion-directa/fase-3-determinacion-rendimiento-neto-total/reduccion-rendimiento-neto-inicio-actividad-economica.html",
    consultedOn,
  },
];

export type NewActivityReductionValue = {
  percent: number;
  /** The reduction applies to at most this much positive net income, in cents. */
  netIncomeCapMinor: number;
};

export const newActivityReduction2026: TaxRule<NewActivityReductionValue> = {
  id: "es.irpf.new-activity-reduction.2026",
  jurisdiction: "ES",
  subject: newActivityReductionSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { percent: 20, netIncomeCapMinor: 10_000_000 },
  sources,
  assumptions: [
    "A person who starts an economic activity under direct estimation can reduce the positive net income by 20% in the first year it is positive and in the next year, on at most 100,000 EUR of net income.",
    "It does not apply when the person carried on an economic activity in the year before the start, or when more than half of the income comes from the person or company they worked for as an employee the year before.",
    "NEVIO shows the saving as a possibility. It does not apply the reduction to the estimates, because it cannot check those conditions.",
  ],
  status: "reviewed",
};

export const newActivityReductionRegistry = createRuleRegistry([newActivityReduction2026]);
