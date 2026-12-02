import { createRuleRegistry, type RuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";
import { realDecretoLey432026Pending } from "@/features/taxes/rules/es/modelo-130-percentage";

export const simplifiedFlatExpensesSubject = "simplified-direct-estimation.flat-expenses";

const consultedOn = "2026-12-02";

const simplifiedSource: RuleSource = {
  title: "Simplified direct estimation",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/irpf/empresarios-individuales-profesionales/regimenes-determinar-rendimiento-actividad/estimacion-directa-simplificada.html",
  consultedOn,
};

const decreeSource: RuleSource = {
  title: "Measures of Real Decreto-ley 43/2026 (25 November 2026)",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/noviembre/25/medidas-tributarias-introducidas-real-decreto-432026.html",
  consultedOn,
};

export type SimplifiedFlatExpensesValue = {
  percent: number;
  yearlyCapMinor: number;
};

export const simplifiedFlatExpenses2025: TaxRule<SimplifiedFlatExpensesValue> = {
  id: "es.simplified-direct-estimation.flat-expenses.2025",
  jurisdiction: "ES",
  subject: simplifiedFlatExpensesSubject,
  version: consultedOn,
  validFrom: "2025-01-01",
  validTo: "2025-12-31",
  value: { percent: 5, yearlyCapMinor: 200_000 },
  sources: [simplifiedSource],
  assumptions: [
    "The flat item is 5% of positive net income before the item, with a yearly cap of 2,000 EUR.",
    "This rule is superseded for 2026.",
    "Percentages are rounded to the cent, half up.",
  ],
  status: "superseded",
};

export const simplifiedFlatExpenses2026: TaxRule<SimplifiedFlatExpensesValue> = {
  id: "es.simplified-direct-estimation.flat-expenses.2026",
  jurisdiction: "ES",
  subject: simplifiedFlatExpensesSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { percent: 10, yearlyCapMinor: 300_000 },
  sources: [simplifiedSource, decreeSource],
  assumptions: [
    "The flat item is 10% of positive net income before the item, with a yearly cap of 3,000 EUR.",
    "The yearly cap applies to the cumulative amount.",
    "Percentages are rounded to the cent, half up.",
    "The flat item is not combined with the reduction for economically dependent self-employed workers. This estimate does not apply that reduction.",
  ],
  status: "reviewed",
  pendingLegalBasis: realDecretoLey432026Pending,
};

export const simplifiedFlatExpensesRegistry: RuleRegistry<SimplifiedFlatExpensesValue> = createRuleRegistry([
  simplifiedFlatExpenses2025,
  simplifiedFlatExpenses2026,
]);
