import type { UiLocale } from "@/lib/i18n/locale";

export const modelo349Text: Record<UiLocale, {
  section: string;
  title: (quarter: number) => string;
  intro: string;
  none: string;
  client: string;
  vatNumber: string;
  key: string;
  base: string;
  total: string;
  spanishVat: (count: number) => string;
  notes: string[];
  guide: string;
}> = {
  es: {
    section: "Operaciones con clientes de la UE (Modelo 349)",
    title: (quarter) => `Tu Modelo 349 del ${quarter}.º trimestre`,
    intro: "Las facturas sin IVA a empresas de otros países de la UE, sumadas por cliente. Se presenta en el mismo plazo que el 303 del trimestre.",
    none: "Este trimestre no hay facturas sin IVA a clientes de otros países de la UE: no tienes que presentar el 349.",
    client: "Cliente",
    vatNumber: "NIF-IVA",
    key: "Clave",
    base: "Base imponible",
    total: "Total del trimestre",
    spanishVat: (count) => `${count} ${count === 1 ? "factura" : "facturas"} a clientes de la UE llevan IVA español: no cuentan aquí. Si el cliente es una empresa con NIF-IVA válido, la factura va sin IVA.`,
    notes: [
      "Clave S: prestaciones de servicios a empresas de otro Estado miembro. NEVIO no cubre las entregas de bienes (clave E).",
      "El mismo total va en la casilla 59 del Modelo 303 del trimestre.",
      "Comprueba cada NIF-IVA en el censo VIES de la Comisión Europea antes de presentar.",
      "Se presenta cada mes, y no cada trimestre, si el total de estas operaciones pasa de 50.000 € en el trimestre o en alguno de los cuatro anteriores.",
    ],
    guide: "Facturar a clientes de la UE",
  },
  en: {
    section: "Sales to EU clients (Modelo 349)",
    title: (quarter) => `Your quarter ${quarter} Modelo 349`,
    intro: "Your invoices without VAT to businesses in other EU countries, summed per client. It is filed in the same window as the quarter's Modelo 303.",
    none: "No invoice without VAT to a client in another EU country this quarter: you do not have to file the 349.",
    client: "Client",
    vatNumber: "EU VAT number",
    key: "Key",
    base: "Taxable base",
    total: "Quarter total",
    spanishVat: (count) => `${count} ${count === 1 ? "invoice" : "invoices"} to EU clients carry Spanish VAT: they do not count here. When the client is a business with a valid EU VAT number, the invoice goes without VAT.`,
    notes: [
      "Key S: services to businesses in another member state. NEVIO does not cover supplies of goods (key E).",
      "The same total goes in box 59 of the quarter's Modelo 303.",
      "Check each VAT number in the European Commission's VIES register before you file.",
      "It is filed monthly instead of quarterly if these operations pass 50,000 EUR in the quarter or in any of the four before.",
    ],
    guide: "Invoicing EU clients",
  },
};
