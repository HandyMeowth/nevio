import { createHash } from "node:crypto";

/**
 * Invoicing records (registros de facturación) and their chained hash, as the AEAT specifies
 * them ("Veri-Factu_especificaciones_huella_hash_registros" v0.1.2): SHA-256 over
 * "name=value&..." in a fixed order, UTF-8, uppercase hexadecimal. The database writes the
 * records; this file recomputes them, to check the chain and to build the demo.
 */

export type InvoiceRecord = {
  sequence: number;
  kind: "alta" | "anulacion";
  issuerTaxId: string;
  seriesNumber: string;
  /** DD-MM-YYYY */
  issueDate: string;
  invoiceType: string | null;
  vatTotal: string | null;
  total: string | null;
  previousHash: string | null;
  /** YYYY-MM-DDThh:mm:ss+hh:mm */
  generatedAt: string;
  hash: string;
};

export const verifactuSources = [
  {
    title: "Nota informativa sobre VERI*FACTU (aplazamiento hasta octubre de 2028)",
    publisher: "Ministerio de Hacienda",
    url: "https://www.hacienda.gob.es/sgt/gabsehacienda/nota-informativa-verifactu.pdf",
    consultedOn: "2026-12-07",
  },
  {
    title: "Huella o «hash» de los registros: preguntas frecuentes",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/preguntas-frecuentes/huella-hash.html",
    consultedOn: "2026-12-07",
  },
  {
    title: "Contenido del registro de facturación de alta",
    publisher: "Agencia Tributaria",
    url: "https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/cuestiones-generales/contenido-registro-facturacion-alta_.html",
    consultedOn: "2026-12-07",
  },
] as const;

export function sha256Upper(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
}

export function altaHashInput(record: Pick<InvoiceRecord, "issuerTaxId" | "seriesNumber" | "issueDate" | "invoiceType" | "vatTotal" | "total" | "previousHash" | "generatedAt">): string {
  return [
    `IDEmisorFactura=${record.issuerTaxId.trim()}`,
    `NumSerieFactura=${record.seriesNumber.trim()}`,
    `FechaExpedicionFactura=${record.issueDate.trim()}`,
    `TipoFactura=${(record.invoiceType ?? "").trim()}`,
    `CuotaTotal=${(record.vatTotal ?? "").trim()}`,
    `ImporteTotal=${(record.total ?? "").trim()}`,
    `Huella=${(record.previousHash ?? "").trim()}`,
    `FechaHoraHusoGenRegistro=${record.generatedAt.trim()}`,
  ].join("&");
}

export function anulacionHashInput(record: Pick<InvoiceRecord, "issuerTaxId" | "seriesNumber" | "issueDate" | "previousHash" | "generatedAt">): string {
  return [
    `IDEmisorFacturaAnulada=${record.issuerTaxId.trim()}`,
    `NumSerieFacturaAnulada=${record.seriesNumber.trim()}`,
    `FechaExpedicionFacturaAnulada=${record.issueDate.trim()}`,
    `Huella=${(record.previousHash ?? "").trim()}`,
    `FechaHoraHusoGenRegistro=${record.generatedAt.trim()}`,
  ].join("&");
}

export function recordHash(record: Omit<InvoiceRecord, "hash" | "sequence">): string {
  return sha256Upper(record.kind === "alta" ? altaHashInput(record) : anulacionHashInput(record));
}

export type ChainCheck = { records: number; intact: boolean; brokenAt: number | null; lastHash: string | null; cancellations: number };

/** Recomputes every hash and every link. The first record has no previous hash. */
export function checkChain(records: readonly InvoiceRecord[]): ChainCheck {
  const sorted = [...records].sort((a, b) => a.sequence - b.sequence);
  let previous: string | null = null;
  for (const [index, record] of sorted.entries()) {
    const linked = record.sequence === index + 1 && (record.previousHash ?? null) === previous;
    if (!linked || recordHash(record) !== record.hash) {
      return { records: sorted.length, intact: false, brokenAt: record.sequence, lastHash: sorted.at(-1)?.hash ?? null, cancellations: sorted.filter((r) => r.kind === "anulacion").length };
    }
    previous = record.hash;
  }
  return { records: sorted.length, intact: true, brokenAt: null, lastHash: previous, cancellations: sorted.filter((r) => r.kind === "anulacion").length };
}

/** "2026-03-01" to "01-03-2026". */
export function recordDate(iso: string): string {
  return `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`;
}

/** 12100 to "121.00". */
export function recordAmount(minor: number): string {
  const sign = minor < 0 ? "-" : "";
  const absolute = Math.abs(minor);
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}

/** Builds a chain of alta records in TypeScript, the way the database does. Used by the demo. */
export function buildAltaChain(
  invoices: readonly { issuerTaxId: string; seriesNumber: string; issueDate: string; invoiceType: string; vatMinor: number; totalMinor: number; generatedAt: string }[],
): InvoiceRecord[] {
  const records: InvoiceRecord[] = [];
  for (const invoice of invoices) {
    const draft = {
      kind: "alta" as const,
      issuerTaxId: invoice.issuerTaxId,
      seriesNumber: invoice.seriesNumber,
      issueDate: recordDate(invoice.issueDate),
      invoiceType: invoice.invoiceType,
      vatTotal: recordAmount(invoice.vatMinor),
      total: recordAmount(invoice.totalMinor),
      previousHash: records.at(-1)?.hash ?? null,
      generatedAt: invoice.generatedAt,
    };
    records.push({ ...draft, sequence: records.length + 1, hash: recordHash(draft) });
  }
  return records;
}
