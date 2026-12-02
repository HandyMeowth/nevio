import { createRuleRegistry, type RuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const modelo130LowIncomeSubject = "modelo-130.low-income-reduction";

const consultedOn = "2026-12-02";

const instructionsSource: RuleSource = {
  title: "Modelo 130 instructions",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/impuestos-tasas/impuesto-sobre-renta-personas-fisicas/modelo-130-irpf______esionales-estimacion-directa-fraccionado_/instrucciones.html",
  consultedOn,
};

const amountSource: RuleSource = {
  title: "Payments on account, amount",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/importe-pagos-fraccionados.html",
  consultedOn,
};

export type LowIncomeBand = {
  upToMinor: number;
  reductionMinor: number;
};

export type LowIncomeReductionValue = {
  bands: readonly LowIncomeBand[];
  aboveBandsMinor: number;
  noPriorActivityMinor: number;
};

export const modelo130LowIncomeReduction2026: TaxRule<LowIncomeReductionValue> = {
  id: "es.modelo-130.low-income-reduction.2026",
  jurisdiction: "ES",
  subject: modelo130LowIncomeSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    bands: [
      { upToMinor: 900_000, reductionMinor: 10_000 },
      { upToMinor: 1_000_000, reductionMinor: 7_500 },
      { upToMinor: 1_100_000, reductionMinor: 5_000 },
      { upToMinor: 1_200_000, reductionMinor: 2_500 },
    ],
    aboveBandsMinor: 0,
    noPriorActivityMinor: 10_000,
  },
  sources: [instructionsSource, amountSource],
  assumptions: [
    "The reduction is 100 EUR at or below 9,000 EUR of previous-year net activity income, 75 EUR at or below 10,000 EUR, 50 EUR at or below 11,000 EUR, and 25 EUR at or below 12,000 EUR.",
    "Previous-year net activity income above 12,000 EUR gives a reduction of zero.",
    "With no activity in the previous year, the previous-year net income counts as zero, so the reduction is 100 EUR. The official instructions say so for box 13.",
    "A previous-year loss is at or below 9,000 EUR, so the reduction is 100 EUR.",
  ],
  status: "reviewed",
};

export const modelo130LowIncomeRegistry: RuleRegistry<LowIncomeReductionValue> = createRuleRegistry([
  modelo130LowIncomeReduction2026,
]);
