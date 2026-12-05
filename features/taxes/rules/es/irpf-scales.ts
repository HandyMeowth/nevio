import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { ProgressiveScale } from "@/features/taxes/progressive-scale";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const irpfStateScaleSubject = "irpf.scale.state";

const consultedOn = "2026-12-04";

const stateSources = [
  {
    title: "Manual práctico de Renta: gravamen de la base liquidable general, escala estatal (arts. 63.1 y 65 Ley IRPF)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-estatal.html",
    consultedOn,
  },
  {
    title: "Ley 35/2006, del IRPF, artículo 63",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/**
 * The state half of the general scale. The AEAT prints the quota owed at the start of each band,
 * and those printed figures are carried here as they are: the estimate matches the manual to the cent.
 */
export const irpfStateScale2026: TaxRule<ProgressiveScale> = {
  id: "es.irpf.scale.state.2026",
  jurisdiction: "ES",
  subject: irpfStateScaleSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: [
    { fromMinor: 0, quotaAtStartMinor: 0, percentHundredths: 950 },
    { fromMinor: 1_245_000, quotaAtStartMinor: 118_275, percentHundredths: 1_200 },
    { fromMinor: 2_020_000, quotaAtStartMinor: 211_275, percentHundredths: 1_500 },
    { fromMinor: 3_520_000, quotaAtStartMinor: 436_275, percentHundredths: 1_850 },
    { fromMinor: 6_000_000, quotaAtStartMinor: 895_075, percentHundredths: 2_250 },
    { fromMinor: 30_000_000, quotaAtStartMinor: 6_295_075, percentHundredths: 2_450 },
  ],
  sources: stateSources,
  assumptions: [
    "The state scale of the general taxable base, which is the same in the fifteen common-regime communities. The community scale is a separate rule and is added to this one.",
    "The scale has not changed since Law 11/2020 added the band above 300.000 euros. Checked against the AEAT practical manual on 4 December 2026.",
    "The Basque Country and Navarre raise their own income tax and are not covered.",
    "The savings scale, which taxes interest, dividends and capital gains, is a different scale and is not here.",
  ],
  status: "reviewed",
};

export const irpfStateScaleRegistry = createRuleRegistry([irpfStateScale2026]);
