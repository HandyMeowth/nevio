import { createRuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const retaMultiActivityRefundSubject = "reta.multi-activity-refund";

const consultedOn = "2026-12-03";

const sources = [
  {
    title: "Régimen Especial de Trabajadores Autónomos: base de cotización 2026 (pluriactividad)",
    publisher: "Seguridad Social",
    url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10724/1320/1322/base%20de%20cotizacion?changeLanguage=es",
    consultedOn,
  },
] as const satisfies readonly RuleSource[];

/** The refund for people who contribute as self-employed and as employees. NEVIO states it and does not compute it. */
export type RetaMultiActivityRefundValue = {
  /** Yearly contributions for common contingencies above which a refund exists, in cents. */
  thresholdMinor: number;
  /** Share of the excess that is refunded. */
  refundPercent: number;
  /** The refund cannot exceed this share of the RETA contributions for common contingencies. */
  capPercentOfRetaContributions: number;
  /** Months after the yearly regularisation within which the refund is paid. */
  paidWithinMonths: number;
};

export const retaMultiActivityRefund2026: TaxRule<RetaMultiActivityRefundValue> = {
  id: "es.reta.multi-activity-refund.2026",
  jurisdiction: "ES",
  subject: retaMultiActivityRefundSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: { thresholdMinor: 1_732_368, refundPercent: 50, capPercentOfRetaContributions: 50, paidWithinMonths: 4 },
  sources,
  assumptions: [
    "People who contribute in 2026 both as self-employed and as employees are entitled to a refund of 50% of the amount by which their contributions for common contingencies exceed 17,323.68 EUR.",
    "The contributions counted are those of the self-employed scheme and those of the employee scheme, including the employer's share. The refund cannot exceed 50% of the contributions paid in the self-employed scheme for common contingencies.",
    "The Seguridad Social pays the refund within four months of the yearly regularisation, or later when it needs data from the person.",
    "NEVIO states this next to the contribution estimate. It does not compute the refund: it does not know the contributions of the employment.",
  ],
  status: "reviewed",
};

export const retaMultiActivityRefundRegistry = createRuleRegistry([retaMultiActivityRefund2026]);
