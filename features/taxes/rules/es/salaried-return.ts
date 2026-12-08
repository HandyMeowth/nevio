import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

const consultedOn = "2026-12-08";

export type EmploymentDeductionValue = {
  /** Full amount up to fullUpToMinor of gross employment income. */
  fullMinor: number;
  fullUpToMinor: number;
  /** Above fullUpToMinor the amount falls by this share of the excess, in hundredths. */
  slopeHundredths: number;
  /** Gross employment income must be below this. */
  limitMinor: number;
  /** Other non-exempt income above this removes the deduction. */
  otherIncomeLimitMinor: number;
};

/** D.A. 61ª Ley IRPF as changed by art. 28 RDL 5/2026: the deduction for low employment income. */
export const employmentDeduction2026: TaxRule<EmploymentDeductionValue> = {
  id: "es.irpf.employment-deduction.2026",
  jurisdiction: "ES",
  subject: "irpf.employment-deduction",
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    fullMinor: 59_089,
    fullUpToMinor: 1_709_400,
    slopeHundredths: 20,
    limitMinor: 2_004_845,
    otherIncomeLimitMinor: 650_000,
  },
  sources: [
    {
      title: "Ley 35/2006 del IRPF, disposición adicional sexagésima primera",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
      consultedOn,
    },
    {
      title: "Boletín informativo: Real Decreto-ley 5/2026, deducción por obtención de rendimientos del trabajo",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Actualidad/Novedades/2026/BOLINFORM%20_RDL_5_2026.pdf",
      consultedOn,
    },
  ] as const satisfies readonly RuleSource[],
  assumptions: [
    "Employees with gross employment income below 20,048.45 EUR and no more than 6,500 EUR of other income deduct 590.89 EUR, less 0.2 per euro above 17,094 EUR.",
    "The deduction never exceeds the part of the state and regional tax that matches the employment income in the base. With employment income only, that is the whole tax.",
  ],
  status: "reviewed",
};

export type FilingObligationValue = {
  /** Gross employment income from one payer below which no return is due. */
  onePayerMinor: number;
  /** The limit when the second and further payers paid more than secondPayersMinor together. */
  severalPayersMinor: number;
  secondPayersMinor: number;
};

/** Art. 96 Ley IRPF: when an employee has to file. */
export const filingObligation2026: TaxRule<FilingObligationValue> = {
  id: "es.irpf.filing-obligation.2026",
  jurisdiction: "ES",
  subject: "irpf.filing-obligation",
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { onePayerMinor: 2_200_000, severalPayersMinor: 1_587_600, secondPayersMinor: 150_000 },
  sources: [
    {
      title: "Ley 35/2006 del IRPF, artículo 96",
      publisher: "BOE",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764",
      consultedOn,
    },
    {
      title: "Manual práctico de Renta 2025: delimitación de la obligación de declarar",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c01-campana-declaracion-renta/quienes-estan-obligados-presentar-declaracion-irpf/delimitacion-obligacion-declarar-irpf.html",
      consultedOn,
    },
  ] as const satisfies readonly RuleSource[],
  assumptions: [
    "Only employment income is checked: 22,000 EUR from one payer, 15,876 EUR when the second and further payers paid more than 1,500 EUR together.",
    "Other reasons to file (a payer not obliged to withhold, alimony, rental imputations, capital income) are not checked.",
    "The limits of the 2025 manual are kept for 2026: article 96 has not changed them.",
  ],
  status: "reviewed",
};

export const employmentDeductionRegistry = createRuleRegistry([employmentDeduction2026]);
export const filingObligationRegistry = createRuleRegistry([filingObligation2026]);
