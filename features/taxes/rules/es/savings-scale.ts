import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { ProgressiveScale } from "@/features/taxes/progressive-scale";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const savingsScaleSubject = "irpf.scale.savings";

const consultedOn = "2026-12-07";

const sources = [
  {
    title: "Manual práctico de Renta: gravamen de la base liquidable del ahorro, escala estatal (art. 66.1 Ley IRPF)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-ahorro/gravamen-estatal.html",
    consultedOn,
  },
  {
    title: "Manual de ayuda a la presentación: 8.4.4 gravamen de la base liquidable del ahorro, estatal y autonómico",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/8-cumplimentacion-irpf/8_4-cuota-integra/8_4_4-gravamen-base-liquidable-ahorro.html",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/**
 * One half of the savings scale. Interest, dividends and capital gains are taxed here, apart from
 * the activity and at lower rates. The state and the community apply the very same figures: unlike
 * the general base, a community sets no scale of its own on savings, so both halves use this rule
 * and the total runs from 19 % to 30 %.
 */
export const savingsScale2026: TaxRule<ProgressiveScale> = {
  id: "es.irpf.scale.savings.2026",
  jurisdiction: "ES",
  subject: savingsScaleSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: [
    { fromMinor: 0, quotaAtStartMinor: 0, percentHundredths: 950 },
    { fromMinor: 600_000, quotaAtStartMinor: 57_000, percentHundredths: 1_050 },
    { fromMinor: 5_000_000, quotaAtStartMinor: 519_000, percentHundredths: 1_150 },
    { fromMinor: 20_000_000, quotaAtStartMinor: 2_244_000, percentHundredths: 1_350 },
    { fromMinor: 30_000_000, quotaAtStartMinor: 3_594_000, percentHundredths: 1_500 },
  ],
  sources,
  assumptions: [
    "Half of the savings scale, applied twice: the state half and the community half carry the same figures, because no community sets its own scale on savings. Added up, the rates run from 19 % to 30 %.",
    "The top band reached 15 % per half for 2025 and is unchanged for 2026. It was 14 % in 2024, so a figure of 28 % at the top belongs to an older year.",
    "The personal allowance that the general base could not absorb comes off this base before the scale applies, which the AEAT states as 'la parte que no corresponda con el mínimo personal y familiar'.",
    "The Basque Country and Navarre raise their own income tax and are not covered.",
  ],
  status: "reviewed",
};

export const savingsScaleRegistry = createRuleRegistry([savingsScale2026]);
