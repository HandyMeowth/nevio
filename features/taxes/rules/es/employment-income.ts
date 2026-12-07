import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const employmentIncomeSubject = "irpf.employment-income";

const consultedOn = "2026-12-07";

const sources = [
  {
    title: "Ley 35/2006 del IRPF, artículos 19 y 20",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
    consultedOn,
  },
  {
    title: "Manual práctico de Renta: determinación del rendimiento neto reducido del trabajo",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2024/c03-rendimientos-trabajo/rendimiento-neto-trabajo-integrar-base-imponible/fase-3-determinacion-rendimiento-neto-reducido.html",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

export type EmploymentIncomeValue = {
  /** Art. 19.2.f: the flat "otros gastos" every employee deducts, never below a zero net. */
  otherExpensesMinor: number;
  /** Art. 20: no reduction when income other than employment, exempt income aside, is above this. */
  otherIncomeLimitMinor: number;
  /** Art. 20: the reduction by net employment income, in three bands. */
  reduction: {
    fullUpToMinor: number;
    fullMinor: number;
    firstBandToMinor: number;
    /** Reduction falls by this per euro above fullUpToMinor, in hundredths. */
    firstBandSlope: number;
    secondBandStartMinor: number;
    secondBandToMinor: number;
    secondBandSlope: number;
  };
};

export const employmentIncome2026: TaxRule<EmploymentIncomeValue> = {
  id: "es.irpf.employment-income.2026",
  jurisdiction: "ES",
  subject: employmentIncomeSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    otherExpensesMinor: 200_000,
    otherIncomeLimitMinor: 650_000,
    reduction: {
      fullUpToMinor: 1_485_200,
      fullMinor: 730_200,
      firstBandToMinor: 1_767_352,
      firstBandSlope: 175,
      secondBandStartMinor: 236_434,
      secondBandToMinor: 1_974_750,
      secondBandSlope: 114,
    },
  },
  sources,
  assumptions: [
    "The net income from employment is the gross pay on the withholding certificate less the employee's Social Security contributions and the 2,000 EUR flat expense.",
    "The reduction for employment income is lost when income other than employment, such as the activity's net income, is above 6,500 EUR. This is the usual case for people who are employees and self-employed at the same time.",
    "The extra expenses for moving for a job, for a disability, union fees and legal defence are not modelled.",
  ],
  status: "reviewed",
};

export const employmentIncomeRegistry = createRuleRegistry([employmentIncome2026]);
