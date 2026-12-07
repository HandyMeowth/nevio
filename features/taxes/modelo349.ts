import type { VatTreatment } from "@/features/finance/invoice-amounts";

/** The other member states of the EU, by the code NEVIO stores on a client. Spain is left out. */
export const euCountries = new Set([
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "FI", "FR", "GR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
]);

/** The prefix of a VAT number in the VIES register. Greece is EL there, not GR. */
const viesPrefix = (country: string) => (country === "GR" ? "EL" : country);

export type Modelo349Invoice = {
  issueDate: string;
  client: { legalName: string; taxId: string; country: string };
  lines: readonly { vatTreatment: VatTreatment; amountMinor: number }[];
};

export type Modelo349Operator = {
  /** The client's EU VAT number as it goes on the return: country prefix + number. */
  vatNumber: string;
  name: string;
  country: string;
  /** "S": services provided to a business in another member state. */
  key: "S";
  baseMinor: number;
  invoices: number;
};

export type Modelo349Summary = {
  operators: Modelo349Operator[];
  totalMinor: number;
  /** Invoices to an EU client that carry Spanish VAT: not intra-EU supplies as invoiced. */
  withSpanishVat: number;
};

/**
 * The quarter's Modelo 349 (intra-EU services, key S): invoices issued without VAT to a client in
 * another member state, summed per client. Goods (key E) are not modelled: NEVIO's invoices are
 * for services.
 */
export function modelo349Summary(invoices: readonly Modelo349Invoice[], period: { from: string; to: string }): Modelo349Summary {
  const byClient = new Map<string, Modelo349Operator>();
  let withSpanishVat = 0;
  for (const invoice of invoices) {
    if (invoice.issueDate < period.from || invoice.issueDate > period.to) continue;
    const country = invoice.client.country.toUpperCase();
    if (!euCountries.has(country)) continue;
    const exempt = invoice.lines.filter((line) => line.vatTreatment === "no_vat").reduce((sum, line) => sum + line.amountMinor, 0);
    if (invoice.lines.some((line) => line.vatTreatment !== "no_vat")) withSpanishVat += 1;
    if (exempt === 0) continue;
    const prefix = viesPrefix(country);
    const raw = invoice.client.taxId.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const vatNumber = raw.startsWith(prefix) ? raw : `${prefix}${raw}`;
    const entry = byClient.get(vatNumber) ?? { vatNumber, name: invoice.client.legalName, country, key: "S" as const, baseMinor: 0, invoices: 0 };
    entry.baseMinor += exempt;
    entry.invoices += 1;
    byClient.set(vatNumber, entry);
  }
  const operators = [...byClient.values()].sort((a, b) => b.baseMinor - a.baseMinor);
  return { operators, totalMinor: operators.reduce((sum, item) => sum + item.baseMinor, 0), withSpanishVat };
}
