import { deriveInvoiceAmounts, isReverseCharge, reverseChargeRate, type MovementVatTreatment, type VatTreatment } from "@/features/finance/invoice-amounts";
import { groupVat } from "@/features/invoices/amounts";
import { euCountries } from "@/features/taxes/modelo349";
import { vatRates2026 } from "@/features/taxes/rules/es/invoice-rates";
import { buildXlsx, columnName, type XlsxCell, type XlsxSheet } from "@/features/taxes/aeat/xlsx";

/**
 * The AEAT record books of a person in estimación directa, kept jointly for VAT and income tax
 * (Orden HAC/773/2019, artículo 12): one XLSX file, type T, with the sheets EXPEDIDAS_INGRESOS
 * and RECIBIDAS_GASTOS, laid out as the AEAT template PLANTILLA_LIBROS_UNIFICADOS and checked
 * against its record design (LSI.xlsx, updated 01-01-2026).
 */

export const librosSources = [
  {
    title: "Diseños de registro normalizados para los Libros Registro del IVA y del IRPF (XLSX)",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/iva/pre-303/nuevo-servicio-pre303-importacion-libros-electronico/disenos-registro-normalizados-libros-registro.html",
    consultedOn: "2026-12-07",
  },
  {
    title: "Formatos de los Libros Registro de IVA e IRPF",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/Fact_registro/Libros_registro/Formato_Electronico_Comun_Libros_Registro_IVA_IRPF.pdf",
    consultedOn: "2026-12-07",
  },
] as const;

export type BookActivity = { type: "03" | "05"; iae: string };

export type BookInvoice = {
  series: string;
  number: number;
  issueDate: string;
  rectifying: boolean;
  client: { taxId: string; legalName: string; country?: string };
  withholdingPercent: number;
  withholdingMinor: number;
  lines: readonly { vatTreatment: VatTreatment; amountMinor: number }[];
};

export type BookExpense = {
  bookingDate: string;
  amountMinor: number;
  currency: string;
  category: string;
  vatTreatment: MovementVatTreatment | null;
  description: string;
  supplierTaxId: string | null;
  supplierInvoiceNumber: string | null;
};

/** Expense category to the AEAT expense concept. Categories missing here are not deductible as such. */
export const expenseConcepts: Record<string, string> = {
  rent: "G12",
  energy: "GY4",
  telecom_software: "G22",
  transport: "G22",
  meals: "G11",
  insurance: "G20",
  bank_fees: "G24",
  professional_services: "G19",
  other_expense: "G22",
  social_contribution: "G45",
};

type Column = { group?: string; label: string; format: string };

function col(label: string, format: string, group?: string): Column {
  return { label, format, group };
}

const activityColumns = [col("Código", "Alfanumérico (1)", "Actividad"), col("Tipo", "Alfanumérico (2)", "Actividad"), col("Grupo o Epígrafe del IAE", "Alfanumérico (4)", "Actividad")];
const periodColumns = [col("Ejercicio", "Decimal (4,0)", "Autoliquidación"), col("Periodo", "Alfanumérico (2)", "Autoliquidación")];

export const issuedColumns: Column[] = [
  ...periodColumns,
  ...activityColumns,
  col("Tipo de Factura", "Alfanumérico (2)"),
  col("Concepto de Ingreso", "Alfanumérico (3)"),
  col("Ingreso Computable", "Decimal(12,2)"),
  col("Fecha Expedición", "Fecha(dd/mm/yyyy)"),
  col("Fecha Operación", "Fecha(dd/mm/yyyy)"),
  col("Serie", "Alfanumérico (20)", "Identificación de la Factura"),
  col("Número", "Alfanumérico (20)", "Identificación de la Factura"),
  col("Número-Final", "Alfanumérico (20)", "Identificación de la Factura"),
  col("Tipo", "Alfanumérico (2)", "NIF Destinatario"),
  col("Código País", "Alfanumérico (2)", "NIF Destinatario"),
  col("Identificación", "Alfanumérico (20)", "NIF Destinatario"),
  col("Nombre Destinatario", "Alfanumérico (40)"),
  col("Clave de Operación", "Alfanumérico (2)"),
  col("Calificación de la Operación", "Alfanumérico (2)"),
  col("Operación Exenta", "Alfanumérico (2)"),
  col("Total Factura", "Decimal(12,2)"),
  col("Base Imponible", "Decimal(12,2)"),
  col("Tipo de IVA", "Decimal(4,2)"),
  col("Cuota IVA Repercutida", "Decimal(12,2)"),
  col("Tipo de Recargo Eq.", "Decimal(4,2)"),
  col("Cuota Recargo Eq.", "Decimal(12,2)"),
  col("Fecha", "Fecha(dd/mm/yyyy)", "Cobro (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Importe", "Decimal(12,2)", "Cobro (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Medio Utilizado", "Alfanumérico (2)", "Cobro (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Identificación Medio Utilizado", "Alfanumérico (34)", "Cobro (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Tipo Retención del IRPF", "Decimal(4,2)"),
  col("Importe Retenido del IRPF", "Decimal(12,2)"),
  col("Registro Acuerdo Facturación", "Alfanumérico (15)"),
  col("Situación", "Alfanumérico (1)", "Inmueble"),
  col("Referencia Catastral", "Alfanumérico (20)", "Inmueble"),
  col("Referencia Externa", "Alfanumérico (40)"),
];

export const receivedColumns: Column[] = [
  ...periodColumns,
  ...activityColumns,
  col("Tipo de Factura", "Alfanumérico (2)"),
  col("Concepto de Gasto", "Alfanumérico (3)"),
  col("Gasto Deducible", "Decimal(12,2)"),
  col("Fecha Expedición", "Fecha(dd/mm/yyyy)"),
  col("Fecha Operación", "Fecha(dd/mm/yyyy)"),
  col("(Serie-Número)", "Alfanumérico (40)", "Identificación Factura del Expedidor"),
  col("Número-Final", "Alfanumérico (20)", "Identificación Factura del Expedidor"),
  col("Fecha Recepción", "Fecha(dd/mm/yyyy)"),
  col("Número Recepción", "Alfanumérico (20)"),
  col("Número Recepción Final", "Alfanumérico (20)"),
  col("Tipo", "Alfanumérico (2)", "NIF Expedidor"),
  col("Código País", "Alfanumérico (2)", "NIF Expedidor"),
  col("Identificación", "Alfanumérico (20)", "NIF Expedidor"),
  col("Nombre Expedidor", "Alfanumérico (40)"),
  col("Clave de Operación", "Alfanumérico (2)"),
  col("Bien de Inversión", "Alfanumérico (1)"),
  col("Inversión del Sujeto Pasivo", "Alfanumérico (1)"),
  col("Deducible en Periodo Posterior", "Alfanumérico (1)"),
  col("Ejercicio", "Decimal (4,0)", "Periodo Deducción"),
  col("Periodo", "Alfanumérico (2)", "Periodo Deducción"),
  col("Total Factura", "Decimal(12,2)"),
  col("Base Imponible", "Decimal(12,2)"),
  col("Tipo de IVA", "Decimal(4,2)"),
  col("Cuota IVA Soportado", "Decimal(12,2)"),
  col("Cuota Deducible", "Decimal(12,2)"),
  col("Tipo de Recargo Eq.", "Decimal(4,2)"),
  col("Cuota Recargo Eq.", "Decimal(12,2)"),
  col("Fecha", "Fecha(dd/mm/yyyy)", "Pago (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Importe", "Decimal(12,2)", "Pago (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Medio Utilizado", "Alfanumérico (2)", "Pago (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Identificación Medio Utilizado", "Alfanumérico (34)", "Pago (Operación Criterio de Caja de IVA y/o artículo 7.2.1º de Reglamento del IRPF)"),
  col("Tipo Retención del IRPF", "Decimal(4,2)"),
  col("Importe Retenido del IRPF", "Decimal(12,2)"),
  col("Registro Acuerdo Facturación", "Alfanumérico (15)"),
  col("Situación", "Alfanumérico (1)", "Inmueble"),
  col("Referencia Catastral", "Alfanumérico (20)", "Inmueble"),
  col("Referencia Externa", "Alfanumérico (40)"),
];

/** The three header rows of the AEAT template and their merged cells. */
export function headerRows(columns: readonly Column[]): { rows: XlsxCell[][]; merges: string[] } {
  const top: XlsxCell[] = [];
  const second: XlsxCell[] = [];
  const formats: XlsxCell[] = [];
  const merges: string[] = [];
  for (let i = 0; i < columns.length; ) {
    const column = columns[i];
    if (column.group) {
      let end = i;
      while (end + 1 < columns.length && columns[end + 1].group === column.group) end++;
      top[i] = column.group;
      for (let k = i; k <= end; k++) {
        second[k] = columns[k].label;
        formats[k] = columns[k].format;
      }
      if (end > i) merges.push(`${columnName(i)}1:${columnName(end)}1`);
      i = end + 1;
    } else {
      top[i] = column.label;
      formats[i] = column.format;
      merges.push(`${columnName(i)}1:${columnName(i)}2`);
      i += 1;
    }
  }
  const fill = (row: XlsxCell[]) => Array.from({ length: columns.length }, (_, i) => row[i] ?? null);
  return { rows: [fill(top), fill(second), fill(formats)], merges };
}

function quarterOfDate(iso: string): string {
  return `${Math.floor((Number(iso.slice(5, 7)) - 1) / 3) + 1}T`;
}

const euro = (minor: number) => ({ decimal: minor / 100 });
const ratePercent = (treatment: VatTreatment) => vatRates2026.value[treatment];
const text40 = (value: string) => value.replace(/\s+/g, " ").trim().slice(0, 40);

/** The recipient's identification: a Spanish tax id, an EU VAT number (type 02) or another document (type 04). */
function recipientId(client: BookInvoice["client"]): { type: string; country: string; id: string; foreign: boolean } {
  const country = (client.country ?? "ES").toUpperCase();
  const id = client.taxId.toUpperCase().replace(/[\s.\-/]/g, "");
  if (country === "ES") return { type: "", country: "", id, foreign: false };
  if (euCountries.has(country)) return { type: "02", country: "", id, foreign: true };
  return { type: "04", country, id, foreign: true };
}

export function issuedRows(invoices: readonly BookInvoice[], activity: BookActivity, period: { from: string; to: string }): XlsxCell[][] {
  const rows: XlsxCell[][] = [];
  const sorted = [...invoices]
    .filter((invoice) => invoice.issueDate >= period.from && invoice.issueDate <= period.to)
    .sort((a, b) => a.issueDate.localeCompare(b.issueDate) || a.series.localeCompare(b.series) || a.number - b.number);
  for (const invoice of sorted) {
    const recipient = recipientId(invoice.client);
    const groups = groupVat(invoice.lines);
    groups.forEach((group, index) => {
      const taxed = group.treatment !== "no_vat";
      const qualification = taxed ? "S1" : recipient.foreign ? "N2" : "";
      const exempt = !taxed && !recipient.foreign ? "E1" : "";
      const first = index === 0 && invoice.withholdingMinor !== 0;
      rows.push([
        { whole: Number(invoice.issueDate.slice(0, 4)) },
        quarterOfDate(invoice.issueDate),
        "A",
        activity.type,
        activity.iae,
        invoice.rectifying ? "R1" : invoice.client.taxId ? "F1" : "F2",
        "I01",
        euro(group.baseMinor),
        { date: invoice.issueDate },
        null,
        invoice.series,
        String(invoice.number),
        null,
        recipient.type,
        recipient.country,
        recipient.id,
        invoice.client.taxId ? text40(invoice.client.legalName) : "VENTAS A CONSUMIDOR FINAL",
        "01",
        qualification,
        exempt,
        euro(group.baseMinor + (taxed ? group.vatMinor : 0)),
        euro(group.baseMinor),
        taxed ? { decimal: ratePercent(group.treatment) } : null,
        taxed ? euro(group.vatMinor) : null,
        null,
        null,
        null,
        null,
        null,
        null,
        first ? { decimal: invoice.withholdingPercent } : null,
        first ? euro(invoice.withholdingMinor) : null,
        null,
        null,
        null,
        null,
      ]);
    });
  }
  return rows;
}

export type ReceivedBook = { rows: XlsxCell[][]; missingSupplier: number; missingVat: number; otherCurrency: number };

export function receivedRows(expenses: readonly BookExpense[], activity: BookActivity, period: { from: string; to: string }): ReceivedBook {
  const rows: XlsxCell[][] = [];
  let missingSupplier = 0;
  let missingVat = 0;
  let otherCurrency = 0;
  let invoiceNumber = 0;
  let noInvoiceNumber = 0;
  const sorted = [...expenses]
    .filter((expense) => expense.amountMinor < 0 && expense.bookingDate >= period.from && expense.bookingDate <= period.to && expenseConcepts[expense.category])
    .sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));
  for (const expense of sorted) {
    if (expense.currency !== "EUR") {
      otherCurrency += 1;
      continue;
    }
    const concept = expenseConcepts[expense.category];
    const year = { whole: Number(expense.bookingDate.slice(0, 4)) };
    const quarter = quarterOfDate(expense.bookingDate);
    const head: XlsxCell[] = [year, quarter, "A", activity.type, activity.iae];
    if (expense.category === "social_contribution") {
      // A contribution has no invoice: its own numbering, no supplier tax id, no VAT.
      noInvoiceNumber += 1;
      const amount = euro(-expense.amountMinor);
      rows.push([
        ...head, "SF", concept, amount, { date: expense.bookingDate }, null, null, null, { date: expense.bookingDate },
        String(noInvoiceNumber), null, null, null, null, "TESORERIA GENERAL SEGURIDAD SOCIAL", "01", "N", "N", "N", null, null,
        amount, amount, { decimal: 0 }, euro(0), euro(0), null, null, null, null, null, null, null, null, null, null, null, null,
      ]);
      continue;
    }
    const amounts = deriveInvoiceAmounts({ amountMinor: expense.amountMinor, vatTreatment: expense.vatTreatment, withholdingPercent: null });
    if (!amounts || expense.vatTreatment === null) {
      missingVat += 1;
      continue;
    }
    const supplierTaxId = expense.supplierTaxId?.toUpperCase() ?? "";
    const supplierNumber = expense.supplierInvoiceNumber ?? "";
    if (!supplierTaxId || !supplierNumber) {
      missingSupplier += 1;
    }
    invoiceNumber += 1;
    const spanish = supplierTaxId === "" || /^[A-Z0-9]\d{7}[A-Z0-9]$/.test(supplierTaxId);
    // Reverse charge: no VAT on the invoice, the buyer self-assesses it at the general rate and deducts it.
    const reverse = isReverseCharge(expense.vatTreatment);
    const rate = reverse ? ratePercent(reverseChargeRate) : ratePercent(expense.vatTreatment as VatTreatment);
    const vatShown = reverse ? amounts.selfAssessedVatMinor : amounts.vatMinor;
    rows.push([
      ...head,
      "F1",
      concept,
      euro(amounts.baseMinor),
      { date: expense.bookingDate },
      null,
      supplierNumber,
      null,
      { date: expense.bookingDate },
      String(invoiceNumber),
      null,
      spanish ? "" : "02",
      "",
      supplierTaxId,
      text40(expense.description),
      "01",
      "N",
      reverse ? "S" : "N",
      "N",
      null,
      null,
      euro(amounts.baseMinor + amounts.vatMinor),
      euro(amounts.baseMinor),
      { decimal: rate },
      euro(vatShown),
      euro(vatShown),
      null, null, null, null, null, null, null, null, null, null, null, null,
    ]);
  }
  return { rows, missingSupplier, missingVat, otherCurrency };
}

export type LibrosRegistro = {
  fileName: string;
  bytes: Uint8Array;
  issued: number;
  received: number;
  missingSupplier: number;
  missingVat: number;
  otherCurrency: number;
};

/** Removes characters a file name cannot carry. */
function fileNamePart(value: string): string {
  return value.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim();
}

export function buildLibrosRegistro(input: {
  year: number;
  /** The books cover 1 January to the end of this quarter. */
  quarter: 1 | 2 | 3 | 4;
  taxId: string;
  surnames: string;
  firstName: string;
  activity: BookActivity;
  invoices: readonly BookInvoice[];
  expenses: readonly BookExpense[];
}): LibrosRegistro {
  const ends = ["03-31", "06-30", "09-30", "12-31"];
  const period = { from: `${input.year}-01-01`, to: `${input.year}-${ends[input.quarter - 1]}` };
  const issued = issuedRows(input.invoices, input.activity, period);
  const received = receivedRows(input.expenses, input.activity, period);
  const issuedHead = headerRows(issuedColumns);
  const receivedHead = headerRows(receivedColumns);
  const sheets: XlsxSheet[] = [
    { name: "EXPEDIDAS_INGRESOS", rows: [...issuedHead.rows, ...issued], merges: issuedHead.merges },
    { name: "RECIBIDAS_GASTOS", rows: [...receivedHead.rows, ...received.rows], merges: receivedHead.merges },
  ];
  const holder = fileNamePart(`${input.surnames}, ${input.firstName}`);
  return {
    fileName: `${input.year}${input.taxId}T${holder}.xlsx`,
    bytes: buildXlsx(sheets),
    issued: issued.length,
    received: received.rows.length,
    missingSupplier: received.missingSupplier,
    missingVat: received.missingVat,
    otherCurrency: received.otherCurrency,
  };
}
