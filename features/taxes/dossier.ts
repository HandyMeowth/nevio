import { neutralizeCsvCell } from "@/features/finance/export-format";
import { zipStored } from "@/features/taxes/aeat/xlsx";
import { modelo303BoxOrder, type Modelo303Estimate } from "@/features/taxes/modelo303";
import type { Modelo349Summary } from "@/features/taxes/modelo349";
import { taxesText } from "@/lib/i18n/taxes";

/**
 * The quarter's dossier for the user's gestor: one ZIP the user downloads and sends. Written in
 * Spanish, since it is read by a Spanish tax adviser. CSV files use semicolons and decimal commas,
 * as a Spanish spreadsheet expects, with a byte order mark so accents open correctly.
 */
export type DossierInput = {
  year: 2026;
  quarter: 1 | 2 | 3 | 4;
  generatedOn: string;
  books: { fileName: string; bytes: Uint8Array };
  estimate303: Modelo303Estimate | null;
  summary349: Modelo349Summary;
  invoices: readonly { fileName: string; bytes: Uint8Array }[];
  /** Last day to file the quarter's 303 and 349, from the filing calendar. */
  dueOn?: string | null;
};

const bom = "﻿";
const encoder = new TextEncoder();

function cell(value: string): string {
  const text = neutralizeCsvCell(value);
  return /[";\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** 123456 -> "1234,56". */
export function euros(minor: number): string {
  const sign = minor < 0 ? "-" : "";
  const abs = Math.abs(minor);
  return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, "0")}`;
}

/** 123456 -> "1.234,56 €", for the readme. */
export function eurosText(minor: number): string {
  const abs = Math.abs(minor);
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${minor < 0 ? "-" : ""}${whole},${String(abs % 100).padStart(2, "0")} €`;
}

const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "2027-01-30" -> "30 de enero de 2027". */
export function spanishDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} de ${months[month - 1]} de ${year}`;
}

/** The first lines of the readme: what the quarter comes to, in words a gestor reads in ten seconds. */
export function dossierSummary(input: Pick<DossierInput, "estimate303" | "summary349" | "invoices" | "dueOn">): string[] {
  const lines: string[] = [];
  const e = input.estimate303;
  if (!e) {
    lines.push("- Modelo 303 (IVA): sin estimación para este trimestre.");
  } else if (e.meaning === "to-pay") {
    lines.push(`- Modelo 303 (IVA): ${eurosText(e.boxes["71"])} a ingresar (casilla 71).`);
  } else if (e.meaning === "zero") {
    lines.push("- Modelo 303 (IVA): resultado cero, nada que ingresar.");
  } else if (e.meaning === "carry-forward") {
    lines.push(`- Modelo 303 (IVA): resultado negativo de ${eurosText(Math.abs(e.boxes["71"]))}, a compensar en el periodo siguiente (casilla 87: ${eurosText(e.boxes["87"])}).`);
  } else {
    lines.push(`- Modelo 303 (IVA): resultado negativo de ${eurosText(Math.abs(e.boxes["71"]))}: en el 4.º trimestre se puede pedir la devolución o compensarlo.`);
  }
  const operators = input.summary349.operators.length;
  lines.push(
    operators > 0
      ? `- Modelo 349: ${operators} ${operators === 1 ? "operador intracomunitario" : "operadores intracomunitarios"} en el trimestre (detalle en modelo-349).`
      : "- Modelo 349: ninguna operación intracomunitaria registrada en el trimestre.",
  );
  if (input.dueOn) {
    lines.push(`- Plazo para presentar el 303${operators > 0 ? " y el 349" : ""}: hasta el ${spanishDate(input.dueOn)}.`);
  }
  lines.push(`- Facturas emitidas con NEVIO en el trimestre: ${input.invoices.length}.`);
  return lines;
}

function csv(rows: readonly (readonly string[])[]): Uint8Array {
  return encoder.encode(bom + rows.map((row) => row.map(cell).join(";")).join("\r\n") + "\r\n");
}

export function dossierFileName(year: number, quarter: number): string {
  return `NEVIO-dossier-${year}-${quarter}T.zip`;
}

/** The LEEME.txt of the dossier. Also shown in the demo, where nothing can be downloaded. */
export function dossierReadme(input: Omit<DossierInput, "books" | "invoices"> & { booksFileName: string; invoices: readonly unknown[] }): string {
  const q = `${input.quarter}T`;
  return [
    `NEVIO · Dossier del ${input.quarter}.º trimestre de ${input.year}`,
    `Preparado por el titular con NEVIO el ${spanishDate(input.generatedOn)}, para su gestor.`,
    "",
    "RESUMEN",
    ...dossierSummary({ estimate303: input.estimate303, summary349: input.summary349, invoices: input.invoices as DossierInput["invoices"], dueOn: input.dueOn }),
    "",
    "QUÉ HACER",
    "1. Revisa los libros registro y las casillas del Modelo 303.",
    "2. El Modelo 130 (IRPF) se calcula con los libros registro incluidos: ingresos y gastos desde el 1 de enero.",
    "3. Si todo cuadra, presenta en la Sede de la AEAT dentro del plazo.",
    "4. Si una cifra no coincide, avisa al titular: la corrige en NEVIO y te envía un dossier nuevo.",
    "",
    "CONTENIDO",
    `- ${input.booksFileName}: libros registro de IVA e IRPF en el formato de la Agencia Tributaria, del 1 de enero al final del trimestre.`,
    `- modelo-303-${q}.csv: casillas del Modelo 303 del trimestre estimadas por NEVIO.`,
    `- modelo-349-${q}.csv: operaciones intracomunitarias del trimestre por operador (clave S: servicios prestados; clave I: servicios adquiridos).`,
    input.invoices.length > 0 ? `- facturas/: las ${input.invoices.length} facturas emitidas en el trimestre, en PDF.` : "- No hay facturas emitidas con NEVIO en el trimestre.",
    "",
    "AVISOS",
    "Las cifras son estimaciones a partir de los movimientos bancarios y las facturas que el titular ha registrado en NEVIO.",
    "Las compensaciones de trimestres anteriores se arrastran desde el primero de 2026 tal como NEVIO los calcula: si se presentaron otras cifras, prevalecen las presentadas.",
    "NEVIO no presenta declaraciones ni asesora. Revisa las cifras antes de presentar.",
  ].join("\r\n");
}

export function buildDossier(input: DossierInput): Uint8Array {
  const q = `${input.quarter}T`;
  const entries: { name: string; data: Uint8Array }[] = [];
  const readme = dossierReadme({ ...input, booksFileName: input.books.fileName });
  entries.push({ name: "LEEME.txt", data: encoder.encode(bom + readme + "\r\n") });
  entries.push({ name: input.books.fileName, data: input.books.bytes });

  const rows303: string[][] = [["casilla", "concepto", "importe_eur"]];
  if (input.estimate303) {
    const labels = taxesText.es.m303.boxLabels;
    for (const box of modelo303BoxOrder) {
      rows303.push([box, labels[box], euros(input.estimate303.boxes[box])]);
    }
  } else {
    rows303.push(["", "sin estimación", ""]);
  }
  entries.push({ name: `modelo-303-${q}.csv`, data: csv(rows303) });

  const rows349: string[][] = [["clave", "nif_iva", "nombre", "pais", "base_eur", "facturas"]];
  for (const operator of input.summary349.operators) {
    rows349.push([operator.key, operator.vatNumber, operator.name, operator.country, euros(operator.baseMinor), String(operator.invoices)]);
  }
  entries.push({ name: `modelo-349-${q}.csv`, data: csv(rows349) });

  for (const invoice of input.invoices) {
    entries.push({ name: `facturas/${invoice.fileName}`, data: invoice.bytes });
  }
  return zipStored(entries);
}
