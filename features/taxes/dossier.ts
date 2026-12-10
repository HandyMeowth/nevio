import { neutralizeCsvCell } from "@/features/finance/export-format";
import { zipStored } from "@/features/taxes/aeat/xlsx";
import { modelo303BoxOrder, type Modelo303Estimate } from "@/features/taxes/modelo303";
import type { Modelo349Summary } from "@/features/taxes/modelo349";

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

function csv(rows: readonly (readonly string[])[]): Uint8Array {
  return encoder.encode(bom + rows.map((row) => row.map(cell).join(";")).join("\r\n") + "\r\n");
}

export function dossierFileName(year: number, quarter: number): string {
  return `NEVIO-dossier-${year}-${quarter}T.zip`;
}

export function buildDossier(input: DossierInput): Uint8Array {
  const q = `${input.quarter}T`;
  const entries: { name: string; data: Uint8Array }[] = [];

  const readme = [
    `Dossier del ${input.quarter}.º trimestre de ${input.year}, preparado con NEVIO el ${input.generatedOn}.`,
    "",
    "Contenido:",
    `- ${input.books.fileName}: libros registro de IVA e IRPF en el formato de la Agencia Tributaria, del 1 de enero al final del trimestre.`,
    `- modelo-303-${q}.csv: casillas del Modelo 303 del trimestre estimadas por NEVIO.`,
    `- modelo-349-${q}.csv: operaciones intracomunitarias del trimestre por operador (clave S: servicios prestados; clave I: servicios adquiridos).`,
    input.invoices.length > 0 ? `- facturas/: las ${input.invoices.length} facturas emitidas en el trimestre, en PDF.` : "- No hay facturas emitidas con NEVIO en el trimestre.",
    "",
    "Las cifras son estimaciones a partir de los movimientos bancarios y las facturas que el titular ha registrado en NEVIO.",
    "Las compensaciones de trimestres anteriores se arrastran desde el primero de 2026 tal como NEVIO los calcula: si se presentaron otras cifras, prevalecen las presentadas.",
    "NEVIO no presenta declaraciones ni asesora. Revisa las cifras antes de presentar.",
  ].join("\r\n");
  entries.push({ name: "LEEME.txt", data: encoder.encode(bom + readme + "\r\n") });
  entries.push({ name: input.books.fileName, data: input.books.bytes });

  const rows303: string[][] = [["casilla", "importe_eur"]];
  if (input.estimate303) {
    for (const box of modelo303BoxOrder) {
      rows303.push([box, euros(input.estimate303.boxes[box])]);
    }
  } else {
    rows303.push(["sin estimación", ""]);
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
