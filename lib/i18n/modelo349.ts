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
  withoutVatNumber: (count: number) => string;
  notes: string[];
  guide: string;
}> = {
  es: {
    section: "Operaciones con la UE (Modelo 349)",
    title: (quarter) => `Tu Modelo 349 del ${quarter}.º trimestre`,
    intro: "Las facturas sin IVA a empresas de otros países de la UE (clave S) y los servicios que compraste a empresas de la UE con inversión del sujeto pasivo (clave I), sumados por operador. Se presenta en el mismo plazo que el 303 del trimestre.",
    none: "Este trimestre no hay operaciones con empresas de otros países de la UE: no tienes que presentar el 349.",
    client: "Cliente o proveedor",
    vatNumber: "NIF-IVA",
    key: "Clave",
    base: "Base imponible",
    total: "Total del trimestre",
    spanishVat: (count) => `${count} ${count === 1 ? "factura" : "facturas"} a clientes de la UE llevan IVA español: no cuentan aquí. Si el cliente es una empresa con NIF-IVA válido, la factura va sin IVA.`,
    withoutVatNumber: (count) => `${count} ${count === 1 ? "compra" : "compras"} a proveedores de la UE sin el NIF-IVA del proveedor: añádelo en el movimiento (datos del proveedor) para que cuente aquí.`,
    notes: [
      "Clave S: servicios prestados a empresas de otro Estado miembro; su total va en la casilla 59 del 303. Clave I: servicios comprados a empresas de otro Estado miembro, que ya están en las casillas 10 y 11 del 303. NEVIO no cubre los bienes (claves E y A).",
      "Comprueba cada NIF-IVA en el censo VIES de la Comisión Europea antes de presentar.",
      "Se presenta cada mes, y no cada trimestre, si el total de estas operaciones pasa de 50.000 € en el trimestre o en alguno de los cuatro anteriores.",
    ],
    guide: "Facturar a clientes de la UE",
  },
  en: {
    section: "Operations with the EU (Modelo 349)",
    title: (quarter) => `Your quarter ${quarter} Modelo 349`,
    intro: "Your invoices without VAT to businesses in other EU countries (key S) and the services you bought from EU businesses under the reverse charge (key I), summed per operator. It is filed in the same window as the quarter's Modelo 303.",
    none: "No operation with businesses in other EU countries this quarter: you do not have to file the 349.",
    client: "Client or supplier",
    vatNumber: "EU VAT number",
    key: "Key",
    base: "Taxable base",
    total: "Quarter total",
    spanishVat: (count) => `${count} ${count === 1 ? "invoice" : "invoices"} to EU clients carry Spanish VAT: they do not count here. When the client is a business with a valid EU VAT number, the invoice goes without VAT.`,
    withoutVatNumber: (count) => `${count} ${count === 1 ? "purchase" : "purchases"} from EU suppliers without the supplier's EU VAT number: add it on the movement (supplier details) so it counts here.`,
    notes: [
      "Key S: services provided to businesses in another member state; their total goes in box 59 of the 303. Key I: services bought from businesses in another member state, already in boxes 10 and 11 of the 303. NEVIO does not cover goods (keys E and A).",
      "Check each VAT number in the European Commission's VIES register before you file.",
      "It is filed monthly instead of quarterly if these operations pass 50,000 EUR in the quarter or in any of the four before.",
    ],
    guide: "Invoicing EU clients",
  },
};
