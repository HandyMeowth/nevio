import { createRuleRegistry, type RuleRegistry } from "@/features/taxes/rules/registry";
import type { TaxRule } from "@/features/taxes/rules/types";

export type RecargoFilingValue = {
  /** A retailer under the equivalence surcharge files no periodic VAT return for the sales in the regime. */
  periodicReturn: false;
  /** What still has to be settled, and by whom. NEVIO prepares none of these. */
  exceptions: readonly ["intra-community-acquisitions", "imports", "taxable-property-transfers"];
  /** The occasional return for intra-community acquisitions. */
  occasionalModel: "309";
};

export const recargoFilingSubject = "vat.recargo-equivalencia.filing";

export const recargoOnlyActivity =
  "This applies when every activity of the person is under the equivalence surcharge. With another activity in the general regime the Modelo 303 stays.";
export const recargoExceptions =
  "Goods bought from another EU country are settled with the occasional Modelo 309, and imports and taxable sales of property are settled apart. NEVIO prepares none of these.";
export const recargoValidityStart =
  "The validity start is the first fiscal year NEVIO applies this rule. It is not a claim that the legal text began on that day.";

/**
 * Under the equivalence surcharge the supplier collects the VAT and the surcharge, and the retailer
 * does not put the VAT charged on its sales in a return. So the quarterly Modelo 303 leaves the calendar.
 */
export const recargoEquivalenciaFiling2026: TaxRule<RecargoFilingValue> = {
  id: "es.vat.recargo-equivalencia.filing",
  jurisdiction: "ES",
  subject: recargoFilingSubject,
  version: "2026-12-10",
  validFrom: "2026-01-01",
  validTo: null,
  value: {
    periodicReturn: false,
    exceptions: ["intra-community-acquisitions", "imports", "taxable-property-transfers"],
    occasionalModel: "309",
  },
  sources: [
    {
      title: "Report A/4/59/15: VAT on intra-community acquisitions under the equivalence surcharge (Ley 37/1992, articles 148 to 163)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/normativa-criterios-interpretativos/doctrina-criterios-interpretativos/criterios-caracter-general-aplicacion-tributos/correcta-aplicacion-iva-adquiciones-intracomunitarias-equival.html",
      consultedOn: "2026-12-10",
    },
  ],
  assumptions: [recargoOnlyActivity, recargoExceptions, recargoValidityStart],
  status: "reviewed",
};

export const recargoEquivalenciaRegistry: RuleRegistry<RecargoFilingValue> = createRuleRegistry([recargoEquivalenciaFiling2026]);
