import { isBlankCsvRow, openCsv, type CsvRecord } from "@/features/finance/csv/rows";
import { parseBookingDate } from "@/features/finance/csv/date";

export type CsvPreview = {
  headerLine: number;
  columns: string[];
  samples: string[][];
};

export type CsvPreviewResult = { ok: true; preview: CsvPreview } | { ok: false; reason: string };

const sampleLimit = 5;
const headerScanRows = 30;

function isAmountCell(value: string): boolean {
  const compact = value
    .trim()
    .replace(/[\u00a0\u202f\s]/g, "")
    .replace(/[€$£¥]/g, "")
    .replace(/(?:EUR|USD|GBP|CHF)/gi, "")
    .replace(/\u2212/g, "-");
  if (compact === "" || compact === "-" || compact === "+") {
    return false;
  }
  return /^[+-]?\(?\d[\d.,]*\)?$/.test(compact) || /^\d[\d.,]*-$/.test(compact);
}

function isLabelRow(cells: string[]): boolean {
  const named = cells.map((cell) => cell.trim()).filter((cell) => cell !== "");
  if (named.length < 2) {
    return false;
  }
  return named.every((cell) => parseBookingDate(cell) === null && !isAmountCell(cell));
}

function firstCandidates(records: CsvRecord[]): CsvRecord[] {
  const candidates: CsvRecord[] = [];
  for (const record of records) {
    if (isBlankCsvRow(record.cells)) {
      continue;
    }
    candidates.push(record);
    if (candidates.length === headerScanRows) {
      break;
    }
  }
  return candidates;
}

function guessHeader(records: CsvRecord[]): CsvRecord | null {
  const candidates = firstCandidates(records);
  if (candidates.length === 0) {
    return null;
  }

  const widths = new Map<number, number>();
  for (const record of candidates) {
    widths.set(record.cells.length, (widths.get(record.cells.length) ?? 0) + 1);
  }

  let modalWidth = 0;
  let modalCount = -1;
  for (const [width, count] of widths) {
    if (width < 2) {
      continue;
    }
    if (count > modalCount || (count === modalCount && width > modalWidth)) {
      modalWidth = width;
      modalCount = count;
    }
  }

  const pool = modalCount > 0 ? candidates.filter((record) => record.cells.length === modalWidth) : candidates;
  return pool.find((record) => isLabelRow(record.cells)) ?? pool[0] ?? null;
}

function columnsOf(cells: string[]): { name: string; index: number }[] | null {
  const columns: { name: string; index: number }[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < cells.length; index += 1) {
    const name = cells[index]?.trim() ?? "";
    if (name === "") {
      continue;
    }
    if (seen.has(name)) {
      return null;
    }
    seen.add(name);
    columns.push({ name, index });
  }
  if (columns.length < 2) {
    return null;
  }
  return columns;
}

/** Guessed header, its column names, and up to five example rows for the mapping screen. */
export function previewCsv(buffer: ArrayBuffer): CsvPreviewResult {
  const opened = openCsv(buffer);
  if (!opened.ok) {
    return opened;
  }

  const header = guessHeader(opened.records);
  if (!header) {
    return { ok: false, reason: "The file has no header row." };
  }
  const columns = columnsOf(header.cells);
  if (!columns) {
    return { ok: false, reason: "The header row is invalid." };
  }

  const samples: string[][] = [];
  for (const record of opened.records) {
    if (record.line <= header.line || isBlankCsvRow(record.cells)) {
      continue;
    }
    samples.push(columns.map((column) => record.cells[column.index] ?? ""));
    if (samples.length === sampleLimit) {
      break;
    }
  }

  return {
    ok: true,
    preview: {
      headerLine: header.line,
      columns: columns.map((column) => column.name),
      samples,
    },
  };
}
