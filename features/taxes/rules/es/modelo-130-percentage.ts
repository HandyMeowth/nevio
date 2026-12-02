import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { PendingLegalBasis, RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const modelo130PercentageSubject = "modelo-130.percentage";

const consultedOn = "2026-12-02";

const amountSource: RuleSource = {
  title: "Payments on account, amount",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/importe-pagos-fraccionados.html",
  consultedOn,
};

const instructionsSource: RuleSource = {
  title: "Modelo 130 instructions",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/impuestos-tasas/impuesto-sobre-renta-personas-fisicas/modelo-130-irpf______esionales-estimacion-directa-fraccionado_/instrucciones.html",
  consultedOn,
};

const decreeSource: RuleSource = {
  title: "Measures of Real Decreto-ley 43/2026 (25 November 2026)",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/noviembre/25/medidas-tributarias-introducidas-real-decreto-432026.html",
  consultedOn,
};

export const realDecretoLey432026Pending: PendingLegalBasis = {
  reason: "Real Decreto-ley 43/2026 has to be validated by Congress within thirty days of 25 November 2026.",
  recheckOn: "2026-12-28",
};

export type Modelo130SinglePercentage = {
  kind: "single";
  percent: number;
};

export type Modelo130TurnoverPercentage = {
  kind: "turnover";
  standardPercent: number;
  reducedPercent: number;
  reducedWhenTurnoverBelowMinor: number;
};

export type Modelo130PercentageValue = Modelo130SinglePercentage | Modelo130TurnoverPercentage;

export const modelo130Percentage2026: TaxRule<Modelo130SinglePercentage> = {
  id: "es.modelo-130.percentage.2026",
  jurisdiction: "ES",
  subject: modelo130PercentageSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { kind: "single", percent: 20 },
  sources: [amountSource, instructionsSource],
  assumptions: [
    "Box 04 is 20% of box 03 when box 03 is positive, and zero when box 03 is not positive.",
    "Percentages are rounded to the cent, half up.",
    "No higher voluntary percentage is applied.",
  ],
  status: "reviewed",
};

export const modelo130Percentage2027: TaxRule<Modelo130TurnoverPercentage> = {
  id: "es.modelo-130.percentage.2027",
  jurisdiction: "ES",
  subject: modelo130PercentageSubject,
  version: consultedOn,
  validFrom: "2027-01-01",
  validTo: null,
  value: {
    kind: "turnover",
    standardPercent: 20,
    reducedPercent: 19,
    reducedWhenTurnoverBelowMinor: 25_000_000,
  },
  sources: [decreeSource, amountSource],
  assumptions: [
    "The percentage is 19% when net turnover in the last income-tax return filed was under 250,000 EUR, and 20% otherwise.",
    "This draft is stored so it can be re-checked, and no calculation uses it.",
  ],
  status: "draft",
  pendingLegalBasis: realDecretoLey432026Pending,
};

export const modelo130PercentageRegistry = createRuleRegistry<Modelo130PercentageValue>([
  modelo130Percentage2026,
  modelo130Percentage2027,
]);
