import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const vatDeductionChecksSubject = "vat.deduction-checks";

const consultedOn = "2026-12-03";

const sources = [
  {
    title: "Manual práctico IVA 2026, capítulo 5, cuestiones más frecuentes (preguntas 1, 3, 5 y 7)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2026/capitulo-05-deducciones-devoluciones/cuestiones-frecuentes-planteadas-capitulo.html",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Three limits on deducting VAT paid that NEVIO points out. It changes no figure because of them. */
export type VatDeductionChecksValue = {
  /** The VAT of an expense is deducted only once the complete invoice is held. */
  invoiceRequired: true;
  /** A car used for the activity and in private is presumed used for the activity at this percentage. */
  mixedUseCarPresumedPercent: number;
  /** VAT on goods given to clients as a courtesy. */
  clientGiftsDeductible: false;
};

export const vatDeductionChecks2026: TaxRule<VatDeductionChecksValue> = {
  id: "es.vat.deduction-checks.2026",
  jurisdiction: "ES",
  subject: vatDeductionChecksSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { invoiceRequired: true, mixedUseCarPresumedPercent: 50, clientGiftsDeductible: false },
  sources,
  assumptions: [
    "NEVIO treats all VAT paid on business expenses as deductible. These checks point out where that may be too much. They change no figure.",
    "VAT paid is deducted only when you hold the complete invoice. NEVIO points out business expenses with VAT and no attached document.",
    "A car used both for the activity and in private is presumed used for the activity at 50%. NEVIO points out transport expenses with VAT. It does not know which car they belong to.",
    "VAT on goods given to clients as a courtesy is not deductible. NEVIO cannot recognise these expenses: you check them yourself.",
    "Other limits of the VAT law are not covered.",
  ],
  status: "reviewed",
};

export const vatDeductionChecksRegistry = createRuleRegistry([vatDeductionChecks2026]);
