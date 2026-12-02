const maxMinorDigits = 14;

function digitsToMinor(digits: string): number | null {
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

/** Integer minor units as a signed decimal string, for example "-12.50". */
export function minorToDecimal(minor: number): string {
  if (!Number.isSafeInteger(minor)) {
    throw new Error("The amount is invalid.");
  }
  const negative = minor < 0;
  const digits = String(negative ? -minor : minor);
  if (digits.length > maxMinorDigits) {
    throw new Error("The amount is invalid.");
  }
  const padded = digits.padStart(3, "0");
  const text = `${padded.slice(0, -2)}.${padded.slice(-2)}`;
  return negative ? `-${text}` : text;
}

export function decimalToMinor(value: string): number | null {
  const match = /^(-?)(\d+)\.(\d{1,2})$/.exec(value.trim());
  if (!match) {
    return null;
  }
  const whole = (match[2] ?? "").replace(/^0+(?=\d)/, "");
  const fraction = (match[3] ?? "").padEnd(2, "0");
  if (whole.length + 2 > maxMinorDigits) {
    return null;
  }
  const digits = `${whole}${fraction}`.replace(/^0+(?=\d)/, "");
  const minor = digitsToMinor(digits === "" ? "0" : digits);
  if (minor === null) {
    return null;
  }
  return match[1] === "-" ? -minor : minor;
}

function groupThousands(whole: string): string {
  let grouped = "";
  for (let index = 0; index < whole.length; index += 1) {
    if (index > 0 && (whole.length - index) % 3 === 0) {
      grouped += ",";
    }
    grouped += whole[index] ?? "";
  }
  return grouped;
}

/** English display from minor units, for example "-1,234.56 EUR". */
export function formatMinor(minor: number, currency: string): string {
  const decimal = minorToDecimal(minor);
  const negative = decimal.startsWith("-");
  const [whole, fraction] = (negative ? decimal.slice(1) : decimal).split(".");
  const code = currency.trim();
  const amount = `${negative ? "-" : ""}${groupThousands(whole ?? "0")}.${fraction ?? "00"}`;
  return code === "" ? amount : `${amount} ${code}`;
}
