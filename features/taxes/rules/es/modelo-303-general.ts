import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const modelo303GeneralSubject = "modelo-303.general-regime";

const consultedOn = "2026-12-02";

const sources = [
  {
    title: "Modelo 303 instructions 2026 (01-1T)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/iva/modelo-303-iva-autoliquidacion_/instrucciones-2026.html",
    consultedOn,
  },
  {
    title: "Modelo 303 instructions 2026 (02 a 12 y 2T a 4T)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/iva/modelo-303-iva-autoliquidacion_/instrucciones-2026/instrucciones-02-12-2t-4t-2026.html",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** Box numbers of the general regime used by the estimate. */
export type Modelo303GeneralValue = {
  charged: {
    rate_4: { base: "01"; amount: "03" };
    rate_10: { base: "04"; amount: "06" };
    rate_21: { base: "07"; amount: "09" };
  };
  deductibleCurrent: { base: "28"; amount: "29" };
};

export const modelo303General2026: TaxRule<Modelo303GeneralValue> = {
  id: "es.modelo-303.general-regime.2026",
  jurisdiction: "ES",
  subject: modelo303GeneralSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    charged: {
      rate_4: { base: "01", amount: "03" },
      rate_10: { base: "04", amount: "06" },
      rate_21: { base: "07", amount: "09" },
    },
    deductibleCurrent: { base: "28", amount: "29" },
  },
  sources,
  assumptions: [
    "Official text: boxes 01 to 03 are for 4%, 04 to 06 for 10%, 07 to 09 for 21%. 64 adds the general regime result (46). 66 equals 64 without joint taxation. 78 cannot exceed 66. 87 = 110 - 78. 69 = 66 + 77 - 78 + 68 + 108. 71 = 69 - 70 + 109.",
    "From the printed form, not from the instruction text: in each group the first box is the base and the last the amount; 28 and 29 are current domestic purchases; 27 is the total charged; 45 the total deductible; 46 = 27 - 45.",
    "Boxes 77, 68, 108, 70 and 109 are zero here: no import VAT, no Basque or Navarre regularization, no corrective return.",
    "Reverse charge on services bought (inversión del sujeto pasivo), at the general 21% rate: from an EU supplier in boxes 10-11 and deducted in 36-37; from outside the EU in boxes 12-13 and deducted in 28-29. The result does not move. Not modeled: the 0% rate, intra-community acquisitions of goods, reverse charge on domestic operations, investment goods, the equivalence surcharge, the simplified regime, the cash-accounting scheme, the pro rata, and the annual boxes of the last period.",
  ],
  status: "reviewed",
};

export const modelo303GeneralRegistry = createRuleRegistry([modelo303General2026]);
