import Papa from "papaparse";

export type CsvEncoding = "utf-8" | "windows-1252";

export type CsvSeparator = ";" | "," | "\t";

export type DecimalStyle = "comma" | "point";

export type DetectedCsv = {
  text: string;
  encoding: CsvEncoding;
  separator: CsvSeparator;
  decimalStyle: DecimalStyle;
};

const separators: readonly CsvSeparator[] = [";", "\t", ","];

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function decode(buffer: ArrayBuffer): { text: string; encoding: CsvEncoding } {
  const bytes = new Uint8Array(buffer);
  try {
    return {
      text: stripBom(new TextDecoder("utf-8", { fatal: true }).decode(bytes)),
      encoding: "utf-8",
    };
  } catch {
    return {
      text: stripBom(new TextDecoder("windows-1252").decode(bytes)),
      encoding: "windows-1252",
    };
  }
}

function previewRows(text: string, separator: CsvSeparator): string[][] {
  const parsed = Papa.parse<string[]>(text, {
    delimiter: separator,
    preview: 30,
    skipEmptyLines: "greedy",
  });
  return parsed.data.filter((row) => row.some((cell) => cell.trim() !== ""));
}

function scoreSeparator(text: string, separator: CsvSeparator): { width: number; consistent: number } | null {
  const rows = previewRows(text, separator);
  if (rows.length === 0) {
    return null;
  }

  const counts = new Map<number, number>();
  for (const row of rows) {
    counts.set(row.length, (counts.get(row.length) ?? 0) + 1);
  }

  let width = 0;
  let consistent = 0;
  for (const [candidate, count] of counts) {
    if (count > consistent || (count === consistent && candidate > width)) {
      width = candidate;
      consistent = count;
    }
  }

  if (width < 2) {
    return null;
  }

  return { width, consistent };
}

function detectSeparator(text: string): CsvSeparator {
  let best: CsvSeparator = ";";
  let bestConsistent = -1;
  let bestWidth = -1;

  for (const separator of separators) {
    const score = scoreSeparator(text, separator);
    if (!score) {
      continue;
    }
    if (score.consistent > bestConsistent || (score.consistent === bestConsistent && score.width > bestWidth)) {
      best = separator;
      bestConsistent = score.consistent;
      bestWidth = score.width;
    }
  }

  return best;
}

function voteText(cell: string): string {
  return cell
    .trim()
    .replace(/[\u00a0\u202f]/g, "")
    .replace(/[€$£¥]/g, "")
    .replace(/(?:EUR|USD|GBP|CHF)/gi, "")
    .replace(/[()]/g, "")
    .replace(/\s+/g, "")
    .replace(/\u2212/g, "-")
    .replace(/^\+/, "")
    .replace(/^-/, "")
    .replace(/-$/, "");
}

function decimalVote(cell: string): DecimalStyle | null {
  const text = voteText(cell);
  const comma =
    /^-?\d{1,3}(?:\.\d{3})*,\d{1,2}$/.test(text) || /^-?\d+,\d{1,2}$/.test(text);
  const point =
    /^-?\d{1,3}(?:,\d{3})*\.\d{1,2}$/.test(text) || /^-?\d+\.\d{1,2}$/.test(text);
  if (comma === point) {
    return null;
  }
  return comma ? "comma" : "point";
}

function detectDecimalStyle(text: string, separator: CsvSeparator): DecimalStyle {
  const rows = previewRows(text, separator).slice(1);
  let comma = 0;
  let point = 0;
  for (const row of rows) {
    for (const cell of row) {
      const vote = decimalVote(cell);
      if (vote === "comma") {
        comma += 1;
      } else if (vote === "point") {
        point += 1;
      }
    }
  }
  if (comma > point) {
    return "comma";
  }
  if (point > comma) {
    return "point";
  }
  return separator === "," ? "point" : "comma";
}

export function detectCsv(buffer: ArrayBuffer): DetectedCsv {
  const decoded = decode(buffer);
  const separator = detectSeparator(decoded.text);
  return {
    text: decoded.text,
    encoding: decoded.encoding,
    separator,
    decimalStyle: detectDecimalStyle(decoded.text, separator),
  };
}
