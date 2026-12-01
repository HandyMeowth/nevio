import Papa from "papaparse";
import { parseAmount, type AmountFailure } from "@/features/finance/csv/amount";
import { parseBookingDate } from "@/features/finance/csv/date";
import { detectCsv, type DecimalStyle } from "@/features/finance/csv/detect";
import { transactionFingerprint } from "@/features/finance/csv/fingerprint";
import { columnMappingSchema, isDebitCreditMapping, type ColumnMapping } from "@/features/finance/csv/mapping";
import { normalizeDescription } from "@/features/finance/csv/normalize";

export const maxCsvBytes = 5 * 1024 * 1024;
export const maxCsvRows = 10_000;

export type AcceptedCsvRow = {
  line: number;
  bookingDate: string;
  valueDate: string | null;
  amountMinor: number;
  originalDescription: string;
  normalizedDescription: string;
  balanceMinor: number | null;
  fingerprint: string;
  raw: Record<string, string>;
};

export type RejectedCsvRow = {
  line: number;
  reason: string;
};

export type CsvReadResult = {
  accepted: AcceptedCsvRow[];
  rejected: RejectedCsvRow[];
};

type LocatedRow = {
  line: number;
  cells: string[];
};

function failure(reason: string, line = 1): CsvReadResult {
  return { accepted: [], rejected: [{ line, reason }] };
}

function reject(line: number, reason: string): RejectedCsvRow {
  return { line, reason };
}

function isBlank(cells: string[]): boolean {
  return cells.every((cell) => cell.trim() === "");
}

function locateRows(rows: string[][]): LocatedRow[] {
  const located: LocatedRow[] = [];
  let line = 1;
  for (const cells of rows) {
    const start = line;
    const internalBreaks = cells.reduce((count, cell) => count + (cell.match(/\n/g)?.length ?? 0), 0);
    line = start + internalBreaks + 1;
    located.push({ line: start, cells });
  }
  return located;
}

function headerMap(cells: string[]): Map<string, number> | null {
  const headers = new Map<string, number>();
  for (let index = 0; index < cells.length; index += 1) {
    const name = cells[index]?.trim() ?? "";
    if (name === "") {
      continue;
    }
    if (headers.has(name)) {
      return null;
    }
    headers.set(name, index);
  }
  return headers;
}

function cell(cells: string[], headers: Map<string, number>, name: string | undefined): string {
  if (!name) {
    return "";
  }
  const index = headers.get(name);
  if (index === undefined) {
    return "";
  }
  return cells[index] ?? "";
}

function codePoints(value: string, max: number): string {
  return Array.from(value).slice(0, max).join("");
}

function amountReason(reason: AmountFailure): string {
  if (reason === "ambiguous") {
    return "The amount is ambiguous.";
  }
  if (reason === "empty") {
    return "The amount is missing.";
  }
  return "The amount is invalid.";
}

function readDirected(
  value: string,
  decimalStyle: DecimalStyle,
  sign: 1 | -1,
): { ok: true; minor: number | null } | { ok: false; reason: AmountFailure } {
  if (value.trim() === "") {
    return { ok: true, minor: null };
  }
  const parsed = parseAmount(value, decimalStyle);
  if (!parsed.ok) {
    return parsed.reason === "empty" ? { ok: false, reason: "invalid" } : parsed;
  }
  if (parsed.minor < 0) {
    return { ok: false, reason: "invalid" };
  }
  if (parsed.minor === 0) {
    return { ok: true, minor: 0 };
  }
  return { ok: true, minor: sign === -1 ? -parsed.minor : parsed.minor };
}

function optionalDate(value: string): { ok: true; date: string | null } | { ok: false } {
  if (value.trim() === "") {
    return { ok: true, date: null };
  }
  const date = parseBookingDate(value);
  return date ? { ok: true, date } : { ok: false };
}

function optionalBalance(
  value: string,
  decimalStyle: DecimalStyle,
): { ok: true; minor: number | null } | { ok: false } {
  if (value.trim() === "") {
    return { ok: true, minor: null };
  }
  const parsed = parseAmount(value, decimalStyle);
  return parsed.ok ? { ok: true, minor: parsed.minor } : { ok: false };
}

function rawRecord(cells: string[], headers: Map<string, number>): Record<string, string> {
  const raw: Record<string, string> = {};
  for (const [name, index] of headers) {
    raw[name] = cells[index] ?? "";
  }
  return raw;
}

export function readCsvRows(file: ArrayBuffer, input: { accountId: string; mapping: unknown }): CsvReadResult {
  if (!(file instanceof ArrayBuffer)) {
    return failure("The file could not be read.");
  }
  if (file.byteLength > maxCsvBytes) {
    return failure("The file is larger than 5 MB.");
  }

  const accountId = input.accountId.trim();
  if (accountId === "") {
    return failure("The account is missing.");
  }

  const mappingResult = columnMappingSchema.safeParse(input.mapping);
  if (!mappingResult.success) {
    return failure("The column mapping is invalid.");
  }
  const mapping: ColumnMapping = mappingResult.data;

  let detected;
  try {
    detected = detectCsv(file);
  } catch {
    return failure("The file could not be read.");
  }

  const parsed = Papa.parse<string[]>(detected.text, {
    delimiter: detected.separator,
    skipEmptyLines: false,
  });
  if (parsed.errors.some((error) => error.type === "Quotes")) {
    return failure("The file could not be read.");
  }

  const records = locateRows(parsed.data);
  const header = records.find((record) => !isBlank(record.cells));
  if (!header) {
    return failure("The file has no header row.");
  }
  const headers = headerMap(header.cells);
  if (!headers) {
    return failure("The header row is invalid.");
  }

  const required = isDebitCreditMapping(mapping)
    ? [mapping.date, mapping.description, mapping.debit, mapping.credit]
    : [mapping.date, mapping.description, mapping.amount];
  const optional = [mapping.valueDate, mapping.balance].filter((name): name is string => Boolean(name));
  if ([...required, ...optional].some((name) => !headers.has(name))) {
    return failure("A mapped column is missing.");
  }

  const data = records.filter((record) => record.line > header.line && !isBlank(record.cells));
  if (data.length > maxCsvRows) {
    return failure("The file has more than 10,000 rows.");
  }
  if (data.length === 0) {
    return failure("The file has no data rows.");
  }

  const accepted: AcceptedCsvRow[] = [];
  const rejected: RejectedCsvRow[] = [];
  const occurrences = new Map<string, number>();

  for (const record of data) {
    const dateText = cell(record.cells, headers, mapping.date);
    if (dateText.trim() === "") {
      rejected.push(reject(record.line, "The date is missing."));
      continue;
    }
    const bookingDate = parseBookingDate(dateText);
    if (!bookingDate) {
      rejected.push(reject(record.line, "The date is invalid."));
      continue;
    }

    const descriptionText = cell(record.cells, headers, mapping.description);
    const originalDescription = codePoints(descriptionText.trim(), 500);
    const normalizedDescription = normalizeDescription(descriptionText);
    if (originalDescription === "" || normalizedDescription === "") {
      rejected.push(reject(record.line, "The description is missing."));
      continue;
    }

    let amountMinor: number;
    if (isDebitCreditMapping(mapping)) {
      const debit = readDirected(cell(record.cells, headers, mapping.debit), detected.decimalStyle, -1);
      const credit = readDirected(cell(record.cells, headers, mapping.credit), detected.decimalStyle, 1);
      if (!debit.ok) {
        rejected.push(reject(record.line, amountReason(debit.reason)));
        continue;
      }
      if (!credit.ok) {
        rejected.push(reject(record.line, amountReason(credit.reason)));
        continue;
      }
      if (debit.minor === null && credit.minor === null) {
        rejected.push(reject(record.line, "The amount is missing."));
        continue;
      }
      if (debit.minor !== null && debit.minor !== 0 && credit.minor !== null && credit.minor !== 0) {
        rejected.push(reject(record.line, "The debit and credit amounts conflict."));
        continue;
      }
      amountMinor = (debit.minor ?? 0) + (credit.minor ?? 0);
    } else {
      const amountText = cell(record.cells, headers, mapping.amount);
      if (amountText.trim() === "") {
        rejected.push(reject(record.line, "The amount is missing."));
        continue;
      }
      const parsed = parseAmount(amountText, detected.decimalStyle);
      if (!parsed.ok) {
        rejected.push(reject(record.line, amountReason(parsed.reason)));
        continue;
      }
      amountMinor = parsed.minor;
    }

    if (amountMinor === 0) {
      rejected.push(reject(record.line, "The amount is zero."));
      continue;
    }

    const valueDate = optionalDate(mapping.valueDate ? cell(record.cells, headers, mapping.valueDate) : "");
    if (!valueDate.ok) {
      rejected.push(reject(record.line, "The value date is invalid."));
      continue;
    }
    const balance = optionalBalance(
      mapping.balance ? cell(record.cells, headers, mapping.balance) : "",
      detected.decimalStyle,
    );
    if (!balance.ok) {
      rejected.push(reject(record.line, "The balance is invalid."));
      continue;
    }

    const occurrenceKey = `${bookingDate}\u001f${amountMinor}\u001f${normalizedDescription}`;
    const occurrence = (occurrences.get(occurrenceKey) ?? 0) + 1;
    occurrences.set(occurrenceKey, occurrence);

    accepted.push({
      line: record.line,
      bookingDate,
      valueDate: valueDate.date,
      amountMinor,
      originalDescription,
      normalizedDescription,
      balanceMinor: balance.minor,
      fingerprint: transactionFingerprint({
        accountId,
        bookingDate,
        amountMinor,
        normalizedDescription,
        occurrence,
      }),
      raw: rawRecord(record.cells, headers),
    });
  }

  return { accepted, rejected };
}
