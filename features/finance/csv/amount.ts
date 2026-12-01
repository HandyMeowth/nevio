import type { DecimalStyle } from "@/features/finance/csv/detect";

export type AmountFailure = "empty" | "invalid" | "ambiguous" | "overflow";

export type ParsedAmount = { ok: true; minor: number } | { ok: false; reason: AmountFailure };

const MAX_MINOR = 99999999999999;

function fail(reason: AmountFailure): ParsedAmount {
  return { ok: false, reason };
}

function digitsToInteger(digits: string): number | null {
  if (!/^\d+$/.test(digits)) {
    return null;
  }
  let value = 0;
  for (const char of digits) {
    const next = value * 10 + (char.charCodeAt(0) - 48);
    if (!Number.isSafeInteger(next)) {
      return null;
    }
    value = next;
  }
  return value;
}

function withoutSpaceGroups(input: string): string | null {
  if (!input.includes(" ")) {
    return input;
  }

  let decimalIndex = -1;
  for (const char of [",", "."]) {
    const index = input.lastIndexOf(char);
    if (index > decimalIndex && /^\d{1,2}$/.test(input.slice(index + 1))) {
      decimalIndex = index;
    }
  }

  const integer = decimalIndex === -1 ? input : input.slice(0, decimalIndex);
  const rest = decimalIndex === -1 ? "" : input.slice(decimalIndex);
  if (!integer.includes(" ")) {
    return input;
  }

  const groups = integer.split(" ");
  if (!/^\d{1,3}$/.test(groups[0] ?? "")) {
    return null;
  }
  for (const group of groups.slice(1)) {
    if (!/^\d{3}$/.test(group)) {
      return null;
    }
  }
  return groups.join("") + rest;
}

function resolveStyle(skeleton: string, preferred?: DecimalStyle): DecimalStyle | "ambiguous" | "invalid" {
  const dot = skeleton.includes(".");
  const comma = skeleton.includes(",");
  if (dot && comma) {
    const inferred: DecimalStyle = skeleton.lastIndexOf(",") > skeleton.lastIndexOf(".") ? "comma" : "point";
    if (preferred && preferred !== inferred) {
      return "invalid";
    }
    return inferred;
  }
  if (!dot && !comma) {
    return preferred ?? "comma";
  }

  const separator = dot ? "." : ",";
  const pieces = skeleton.split(separator);
  if (pieces.length > 2) {
    const inferred: DecimalStyle = separator === "." ? "comma" : "point";
    if (preferred && preferred !== inferred) {
      return "invalid";
    }
    return inferred;
  }

  const fractionLength = pieces[1]?.length ?? 0;
  if (!preferred) {
    if (fractionLength === 3) {
      return "ambiguous";
    }
    if (fractionLength === 0 || fractionLength > 3) {
      return "invalid";
    }
    return separator === "," ? "comma" : "point";
  }

  const decimalSeparator = preferred === "comma" ? "," : ".";
  if (separator === decimalSeparator) {
    return fractionLength > 2 ? "invalid" : preferred;
  }
  if (fractionLength !== 3) {
    return "invalid";
  }
  return preferred;
}

function minorFromParts(whole: string, fraction: string, negative: boolean): ParsedAmount {
  const wholeDigits = whole.replace(/^0+(?=\d)/, "");
  if (wholeDigits.length > 12) {
    return fail("overflow");
  }
  const combined = `${wholeDigits}${fraction}`.replace(/^0+(?=\d)/, "");
  const magnitude = digitsToInteger(combined);
  if (magnitude === null || magnitude > MAX_MINOR) {
    return fail("overflow");
  }
  if (magnitude === 0 || !negative) {
    return { ok: true, minor: magnitude };
  }
  return { ok: true, minor: -magnitude };
}

/**
 * Converts bank text to integer minor units.
 * Digit characters are scaled by ten as integers; the decimal point is never parsed as a float.
 */
export function parseAmount(input: string, decimalStyle?: DecimalStyle): ParsedAmount {
  if (input.trim() === "") {
    return fail("empty");
  }

  let text = input.trim().replace(/[\u00a0\u202f]/g, " ").replace(/\u2212/g, "-");
  let negative = false;
  if (text.startsWith("(")) {
    if (!text.endsWith(")")) {
      return fail("invalid");
    }
    negative = true;
    text = text.slice(1, -1).trim();
  }

  text = text
    .replace(/[€$£¥]/g, " ")
    .replace(/(?:EUR|USD|GBP|CHF)/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.endsWith("-")) {
    if (negative) {
      return fail("invalid");
    }
    negative = true;
    text = text.slice(0, -1).trim();
  }
  if (text.startsWith("-")) {
    if (negative) {
      return fail("invalid");
    }
    negative = true;
    text = text.slice(1).trim();
  } else if (text.startsWith("+")) {
    text = text.slice(1).trim();
  }

  if (text === "" || /[()+\-]/.test(text)) {
    return fail("invalid");
  }

  const skeleton = withoutSpaceGroups(text);
  if (skeleton === null || skeleton === "" || !/^[\d.,]+$/.test(skeleton)) {
    return fail("invalid");
  }

  const style = resolveStyle(skeleton, decimalStyle);
  if (style === "ambiguous" || style === "invalid") {
    return fail(style);
  }

  const decimalSeparator = style === "comma" ? "," : ".";
  const thousandsSeparator = style === "comma" ? "." : ",";
  const decimalParts = skeleton.split(decimalSeparator);
  if (decimalParts.length > 2) {
    return fail("invalid");
  }
  const fractionRaw = decimalParts[1];
  if (fractionRaw !== undefined && (fractionRaw.length === 0 || fractionRaw.length > 2 || !/^\d+$/.test(fractionRaw))) {
    return fail("invalid");
  }

  const groups = (decimalParts[0] ?? "").split(thousandsSeparator);
  if (groups.length === 1) {
    if (!/^\d+$/.test(groups[0] ?? "")) {
      return fail("invalid");
    }
  } else if (!/^\d{1,3}$/.test(groups[0] ?? "") || groups.slice(1).some((group) => !/^\d{3}$/.test(group))) {
    return fail("invalid");
  }

  const whole = groups.join("");
  return minorFromParts(whole === "" ? "0" : whole, (fractionRaw ?? "").padEnd(2, "0"), negative);
}
