import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const retaNetIncomeSubject = "reta.net-income";

const consultedOn = "2026-12-02";

const sources = [
  {
    title: "Bases and rates 2026",
    publisher: "Seguridad Social",
    url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/10777/36537",
    consultedOn,
  },
  {
    title: "Orden PJC/297/2026 (2026 contribution rules)",
    publisher: "BOE",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

export type RetaNetIncomeValue = {
  standardDeductionPercent: number;
  companyPartnerDeductionPercent: number;
  months: number;
};

export const retaNetIncome2026: TaxRule<RetaNetIncomeValue> = {
  id: "es.reta.net-income.2026",
  jurisdiction: "ES",
  subject: retaNetIncomeSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    standardDeductionPercent: 7,
    companyPartnerDeductionPercent: 3,
    months: 12,
  },
  sources,
  assumptions: [
    "Add back the Social Security contributions already included in the year's expenses, then subtract the generic-expense deduction.",
    "The deduction is 7% of that sum, or 3% for a company partner.",
    "The 90-day registration condition for the 3% is not checked.",
    "The percentage and the division into months are rounded to the cent, half up.",
    "When the sum after adding back contributions is zero or negative, the deduction is zero.",
  ],
  status: "reviewed",
};

export const retaNetIncomeRegistry = createRuleRegistry([retaNetIncome2026]);
