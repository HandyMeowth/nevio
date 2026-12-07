import { deriveInvoiceAmounts, type BusinessInvoiceRow } from "@/features/finance/invoice-amounts";
import type { RuleSource } from "@/features/taxes/rules/types";

/** Withholding on the rent of business premises in 2026, and on payments to professionals. */
export const withholdingRates2026 = { rentPercent: 19, professionalPercent: 15, newProfessionalPercent: 7 } as const;

export const withholdingSources: RuleSource[] = [
  {
    title: "Withholding rates table 2026",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/CUADRO_TIPOS_RETENCION_IRPF_2026.pdf",
    consultedOn: "2026-12-07",
  },
];

export type WithholdingRow = BusinessInvoiceRow & { category: string; bookingDate: string };

export type QuarterWithholdings = {
  /** Modelo 115: rent of premises paid in the quarter. */
  rent: { payments: number; baseMinor: number; withholdingMinor: number };
  /** Modelo 111: payments for professional services, which may carry withholding. */
  professionals: { payments: number; paidMinor: number };
};

/**
 * What the business payments of a quarter suggest for Modelo 115 and Modelo 111. NEVIO does not
 * know whether the landlord is exempt or whether a supplier is a professional who withholds: it
 * shows the amounts to check. The rent base is taken without VAT, as if no withholding was made.
 */
export function quarterWithholdings(rows: readonly WithholdingRow[], period: { from: string; to: string }): QuarterWithholdings {
  const inQuarter = rows.filter((row) => row.bookingDate >= period.from && row.bookingDate <= period.to && row.amountMinor < 0 && row.currency === "EUR");
  let rentBase = 0;
  let rentPayments = 0;
  let professionalsPaid = 0;
  let professionalsPayments = 0;
  for (const row of inQuarter) {
    if (row.category === "rent") {
      const amounts = deriveInvoiceAmounts(row);
      rentBase += amounts ? amounts.baseMinor : -row.amountMinor;
      rentPayments += 1;
    } else if (row.category === "professional_services") {
      professionalsPaid += -row.amountMinor;
      professionalsPayments += 1;
    }
  }
  return {
    rent: { payments: rentPayments, baseMinor: rentBase, withholdingMinor: Math.round((rentBase * withholdingRates2026.rentPercent) / 100) },
    professionals: { payments: professionalsPayments, paidMinor: professionalsPaid },
  };
}
