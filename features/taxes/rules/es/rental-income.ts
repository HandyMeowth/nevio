import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const rentalIncomeSubject = "irpf.rental-income";

const consultedOn = "2026-12-07";

const sources = [
  {
    title: "Ley 35/2006 del IRPF, artículo 23 (en la redacción de la Ley 12/2023, de 24 de mayo)",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn,
  },
  {
    title: "Reglamento del IRPF, artículos 13 y 14 (gastos deducibles y amortización)",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

export type RentalIncomeValue = {
  /** Yearly amortisation of the building, on the higher of cost and cadastral value, land excluded. */
  amortisationPercent: number;
  /** Reductions of a positive net income from renting a home, by case. */
  reductions: { older: number; general: number; renovated: number; young: number; lowered: number };
};

export const rentalIncome2026: TaxRule<RentalIncomeValue> = {
  id: "es.irpf.rental-income.2026",
  jurisdiction: "ES",
  subject: rentalIncomeSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { amortisationPercent: 3, reductions: { older: 60, general: 50, renovated: 60, young: 70, lowered: 90 } },
  sources,
  assumptions: [
    "Interest on the loan and repair costs count only up to the rent received; the rest moves to the next four years. NEVIO does not carry it.",
    "The reduction applies only to a positive net income from renting a home as the tenant's permanent home: 60% for contracts signed before 26 May 2023, otherwise 50%, 60% after renovation works, 70% for a young tenant in a stressed area, 90% when the rent was lowered by 5% in a stressed area.",
    "Holiday and seasonal lets get no reduction.",
  ],
  status: "reviewed",
};

export const rentalIncomeRegistry = createRuleRegistry([rentalIncome2026]);
