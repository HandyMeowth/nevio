import type { UiLocale } from "@/lib/i18n/locale";

/** A business payment of the year with no document attached. */
export type UndocumentedExpense = {
  /** The movement, when it comes from the account. The demo has none. */
  id?: string;
  description: string;
  bookingDate: string;
  /** Signed, in cents: a payment is negative. */
  amountMinor: number;
  category: string;
  vatTreatment: string | null;
};

export type MissingInvoiceGroup = {
  supplier: string;
  count: number;
  /** Paid in total, VAT included, as a positive amount in cents. */
  totalMinor: number;
  /** VAT inside those payments that needs an invoice to be deducted. Zero when none is counted. */
  vatAtStakeMinor: number;
  dates: string[];
  amountsMinor: number[];
};

export type MissingInvoices = { groups: MissingInvoiceGroup[]; count: number; totalMinor: number; vatAtStakeMinor: number };

const vatPercent: Record<string, number> = { rate_21: 21, rate_10: 10, rate_4: 4 };

/** Payments that never come with an invoice: the contribution, taxes, transfers, loans. */
const withoutInvoice = new Set(["social_contribution", "tax_payment", "own_account_transfer", "loan", "refund", "salary", "bank_fees"]);

/**
 * The supplier as the bank writes it, without the noise around it: "OPENAI *CHATGPT SUBSCR 12/26"
 * and "Openai" are the same supplier.
 */
export function supplierName(description: string): string {
  const clean = description
    .replace(/[*_]/g, " ")
    .replace(/\b\d[\d/.-]*\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = clean.split(" ").filter(Boolean).slice(0, 2);
  const name = (words[0] ?? description).toLowerCase();
  return name.charAt(0).toUpperCase() + name.slice(1) + (words[1] && words[0].length <= 6 ? ` ${words[1].toLowerCase()}` : "");
}

/**
 * The invoices still to find, grouped by supplier, largest first. It only counts: the VAT at stake
 * is the VAT already inside the amounts NEVIO treats as deductible, nothing is estimated beyond it.
 */
export function missingInvoices(rows: readonly UndocumentedExpense[]): MissingInvoices {
  const groups = new Map<string, MissingInvoiceGroup>();
  for (const row of rows) {
    if (row.amountMinor >= 0 || withoutInvoice.has(row.category)) continue;
    const supplier = supplierName(row.description);
    const paid = -row.amountMinor;
    const percent = row.vatTreatment ? (vatPercent[row.vatTreatment] ?? 0) : 0;
    const group = groups.get(supplier) ?? { supplier, count: 0, totalMinor: 0, vatAtStakeMinor: 0, dates: [], amountsMinor: [] };
    group.count += 1;
    group.totalMinor += paid;
    group.vatAtStakeMinor += Math.round((paid * percent) / (100 + percent));
    group.dates.push(row.bookingDate);
    group.amountsMinor.push(paid);
    groups.set(supplier, group);
  }
  const list = [...groups.values()].sort((a, b) => b.totalMinor - a.totalMinor);
  return {
    groups: list,
    count: list.reduce((sum, group) => sum + group.count, 0),
    totalMinor: list.reduce((sum, group) => sum + group.totalMinor, 0),
    vatAtStakeMinor: list.reduce((sum, group) => sum + group.vatAtStakeMinor, 0),
  };
}

/** A ready email asking one supplier for its invoices. The user sends it from their own mail. */
export function invoiceRequest(group: MissingInvoiceGroup, locale: UiLocale, fmt: { money: (minor: number) => string; date: (iso: string) => string }): { subject: string; body: string; mailto: string } {
  const lines = group.dates.map((date, index) => `- ${fmt.date(date)}: ${fmt.money(group.amountsMinor[index])}`).join("\n");
  const es = locale === "es";
  const subject = es ? `Solicitud de factura: ${group.supplier}` : `Invoice request: ${group.supplier}`;
  const body = es
    ? `Hola:\n\nNecesito la factura completa de ${group.count === 1 ? "este pago" : "estos pagos"}, con mis datos fiscales, para mi contabilidad:\n\n${lines}\n\n¿Podéis enviármela en PDF?\n\nGracias.`
    : `Hello,\n\nI need the full invoice for ${group.count === 1 ? "this payment" : "these payments"}, with my tax details, for my accounts:\n\n${lines}\n\nCould you send it to me as a PDF?\n\nThank you.`;
  return { subject, body, mailto: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
