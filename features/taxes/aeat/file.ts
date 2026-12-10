import {
  modelo130Page1,
  modelo130Page1Length,
  modelo303Page1,
  modelo303Page1Length,
  modelo303Page3,
  modelo303Page3Length,
  type AeatField,
} from "@/features/taxes/aeat/layouts";

export { isPersonalTaxId } from "@/features/taxes/aeat/tax-id";

/**
 * Text for an alphanumeric field: upper case, no accents, only letters, digits and blanks,
 * left aligned and padded with blanks. Ñ and Ç are kept.
 */
export function aeatText(value: string, length: number): string {
  const plain = value
    .toUpperCase()
    .replace(/Ñ/g, "\u0001")
    .replace(/Ç/g, "\u0002")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\u0001/g, "Ñ")
    .replace(/\u0002/g, "Ç")
    .replace(/[^A-Z0-9ÑÇ ]/g, " ")
    .replace(/ +/g, " ")
    .trim();
  return plain.slice(0, length).padEnd(length, " ");
}

/**
 * An amount in cents for a numeric field: right aligned, padded with zeros, no decimal mark.
 * A negative amount is allowed only in a signed field and carries an N in the first position.
 */
export function aeatAmount(minor: number, length: number, signed: boolean): string {
  if (!Number.isSafeInteger(minor)) {
    throw new Error("AEAT file: an amount is not a whole number of cents.");
  }
  if (minor < 0 && !signed) {
    throw new Error("AEAT file: a negative amount does not fit an unsigned field.");
  }
  const digits = String(Math.abs(minor));
  const room = minor < 0 ? length - 1 : length;
  if (digits.length > room) {
    throw new Error("AEAT file: an amount is too long for its field.");
  }
  return minor < 0 ? `N${digits.padStart(length - 1, "0")}` : digits.padStart(length, "0");
}

/**
 * Writes one page from its official layout. A field takes, in this order: the value given for
 * its number, the constant of the layout, the amount given for its box, or the neutral value of
 * its type (zeros for numbers, blanks for text).
 */
export function buildPage(
  layout: readonly AeatField[],
  expectedLength: number,
  values: { byNumber?: Readonly<Record<number, string>>; byBox?: Readonly<Record<string, number>> },
): string {
  let page = "";
  for (const field of layout) {
    if (field.pos !== page.length + 1) {
      throw new Error(`AEAT file: field ${field.n} does not start where the layout says.`);
    }
    const given = values.byNumber?.[field.n];
    const numeric = field.type === "Num" || field.type === "N";
    let text: string;
    if (given !== undefined) {
      text = given;
    } else if (field.constant !== null) {
      text = field.constant;
    } else if (numeric) {
      const minor = field.box !== null ? (values.byBox?.[field.box] ?? 0) : 0;
      text = aeatAmount(minor, field.len, field.type === "N");
    } else {
      text = " ".repeat(field.len);
    }
    if (text.length !== field.len) {
      throw new Error(`AEAT file: field ${field.n} is ${text.length} long, the layout says ${field.len}.`);
    }
    page += text;
  }
  if (page.length !== expectedLength) {
    throw new Error("AEAT file: a page does not have the length of its layout.");
  }
  return page;
}

function envelope(model: "303" | "130", year: number, period: string, developer: { version: string; taxId: string }, pages: string): string {
  const id = `${model}0${year}${period}0000`;
  const header = `<T${id}><AUX>${" ".repeat(70)}${aeatText(developer.version, 4)}${" ".repeat(4)}${aeatText(developer.taxId, 9)}${" ".repeat(213)}</AUX>`;
  if (header.length !== 328) {
    throw new Error("AEAT file: the header does not have the length of its layout.");
  }
  return `${header}${pages}</T${id}>`;
}

export type Modelo303FileInput = {
  year: 2026;
  quarter: 1 | 2 | 3 | 4;
  taxId: string;
  /** Surnames and first name, as the AEAT knows them. */
  name: string;
  /** Box values in cents, by box number, from the NEVIO estimate. */
  boxes: Readonly<Record<string, number>>;
  /** True when no movement was used: the return is filed as "sin actividad". */
  noActivity: boolean;
  developer: { version: string; taxId: string };
};

/** I: amount to pay. N: zero. C: negative, carried forward. A refund is chosen by the user on the AEAT form. */
export function modelo303DeclarationType(resultMinor: number): "I" | "N" | "C" {
  return resultMinor > 0 ? "I" : resultMinor < 0 ? "C" : "N";
}

/**
 * The Modelo 303 file for a quarter of 2026, general regime only, pages 01 and 03 of layout
 * DR303e26v101. It is a draft to import on the AEAT site, where every box stays editable.
 * Choices NEVIO makes for the first profile it supports, all visible and editable after import:
 * not foral, not in the monthly refund register, general regime only, no joint return, no cash
 * accounting, no special pro rata, no insolvency, not in SII, and, in the fourth quarter, not
 * exempt from the annual summary (Modelo 390).
 */
export function buildModelo303File(input: Modelo303FileInput): string {
  const period = `${input.quarter}T`;
  const last = input.quarter === 4;
  const result = input.boxes["71"] ?? 0;
  const page1 = buildPage(modelo303Page1, modelo303Page1Length, {
    byNumber: {
      6: input.noActivity ? "N" : modelo303DeclarationType(result),
      7: aeatText(input.taxId, 9),
      8: aeatText(input.name, 80),
      9: String(input.year),
      10: period,
      11: "2",
      12: "2",
      13: "3",
      14: "2",
      15: "2",
      16: "2",
      // Notes 6, 4 and 3 of the layout: these three have a value only in the last period.
      17: last ? "2" : " ",
      18: last ? "2" : " ",
      19: "2",
      22: "2",
      23: last ? "2" : "0",
      24: "0",
      25: "0",
    },
    byBox: input.boxes,
  });
  const page3 = buildPage(modelo303Page3, modelo303Page3Length, {
    byNumber: {
      // Box 65: 100.00 % belongs to the State administration.
      17: "10000",
      30: input.noActivity ? "X" : " ",
    },
    byBox: input.boxes,
  });
  return envelope("303", input.year, period, input.developer, `${page1}${page3}${modelo303PageDid()}`);
}

/** Length of page DID of layout DR303e26v101, its two tags included. */
export const modelo303PageDidLength = 823;

/**
 * Page DID of layout DR303e26v101: the bank account for a direct debit or a refund. The AEAT form
 * expects the page even when it is empty, and rejects a file without it (error E060010). NEVIO
 * never asks for an account: every field is blank and the SEPA mark is "0" (empty), so the user
 * chooses how to pay or be refunded on the AEAT form.
 */
export function modelo303PageDid(): string {
  const page = `<T303DID00>${" ".repeat(11 + 34 + 70 + 35 + 30 + 2)}0${" ".repeat(617)}</T303DID00>`;
  if (page.length !== modelo303PageDidLength) {
    throw new Error("AEAT file: page DID does not have the length of its layout.");
  }
  return page;
}

export type Modelo130FileInput = {
  year: 2026;
  quarter: 4;
  taxId: string;
  surnames: string;
  firstName: string;
  /** Box values in cents, "01" to "19", from the NEVIO estimate. */
  boxes: Readonly<Record<string, number>>;
  developer: { version: string; taxId: string };
};

/**
 * Note 1 of layout DR130e15v12. I: amount to pay. N: zero result. B: negative result, to deduct
 * in the next quarters. The AEAT form rejects N with a negative result (error 3921).
 */
export function modelo130DeclarationType(resultMinor: number): "I" | "N" | "B" {
  if (resultMinor > 0) return "I";
  return resultMinor < 0 ? "B" : "N";
}

/**
 * With type B the AEAT form reads boxes [14], [17] and [19] as an amount to deduct: it rejects
 * them with a minus sign (errors E010220, E010250, E010270) and adds the sign itself when it
 * imports them. Checked on the AEAT form in December 2026.
 */
function modelo130AmountsToDeduct(boxes: Readonly<Record<string, number>>): Record<string, number> {
  const result: Record<string, number> = { ...boxes };
  for (const box of ["14", "17", "19"]) {
    if (result[box] !== undefined) result[box] = Math.abs(result[box]);
  }
  return result;
}

/**
 * The Modelo 130 file for the fourth quarter of 2026, page 01 of layout DR130e15v12.
 * A draft to import on the AEAT site, where every box stays editable. Not a complementary return.
 */
export function buildModelo130File(input: Modelo130FileInput): string {
  const period = `${input.quarter}T`;
  const type = modelo130DeclarationType(input.boxes["19"] ?? 0);
  const page = buildPage(modelo130Page1, modelo130Page1Length, {
    byNumber: {
      6: type,
      7: aeatText(input.taxId, 9),
      8: aeatText(input.surnames, 60),
      9: aeatText(input.firstName, 20),
      10: String(input.year),
      11: period,
    },
    byBox: type === "B" ? modelo130AmountsToDeduct(input.boxes) : input.boxes,
  });
  return envelope("130", input.year, period, input.developer, page);
}

/** The bytes of the file: the AEAT reads ISO-8859-1. */
export function aeatFileBytes(content: string): Uint8Array {
  const bytes = new Uint8Array(content.length);
  for (let index = 0; index < content.length; index += 1) {
    const code = content.charCodeAt(index);
    if (code > 255) {
      throw new Error("AEAT file: a character does not exist in ISO-8859-1.");
    }
    bytes[index] = code;
  }
  return bytes;
}
