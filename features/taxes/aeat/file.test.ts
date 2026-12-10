import { describe, expect, it } from "vitest";
import {
  aeatAmount,
  aeatFileBytes,
  aeatText,
  buildModelo130File,
  modelo130DeclarationType,
  buildModelo303File,
  buildPage,
  isPersonalTaxId,
  modelo303DeclarationType,
} from "@/features/taxes/aeat/file";
import {
  modelo130Page1,
  modelo130Page1Length,
  modelo303Page1,
  modelo303Page1Length,
  modelo303Page3,
  modelo303Page3Length,
  type AeatField,
} from "@/features/taxes/aeat/layouts";

function contiguous(layout: readonly AeatField[], total: number) {
  let next = 1;
  for (const field of layout) {
    expect(field.pos).toBe(next);
    next += field.len;
  }
  expect(next - 1).toBe(total);
}

/** The text of a field, by its position in the official layout. */
function at(page: string, pos: number, len: number): string {
  return page.slice(pos - 1, pos - 1 + len);
}

describe("official layouts", () => {
  it("have no gap and the total length the AEAT publishes", () => {
    contiguous(modelo303Page1, modelo303Page1Length);
    contiguous(modelo303Page3, modelo303Page3Length);
    contiguous(modelo130Page1, modelo130Page1Length);
    expect([modelo303Page1Length, modelo303Page3Length, modelo130Page1Length]).toEqual([1581, 1017, 600]);
  });

  it("carry each box once per page", () => {
    for (const layout of [modelo303Page1, modelo303Page3, modelo130Page1]) {
      const boxes = layout.flatMap((field) => (field.box ? [field.box] : []));
      expect(new Set(boxes).size).toBe(boxes.length);
    }
  });
});

describe("field formats", () => {
  it("writes text in upper case without accents, padded with blanks", () => {
    expect(aeatText("García-Núñez, José", 22)).toBe("GARCIA NUÑEZ JOSE     ");
    expect(aeatText("abcdef", 3)).toBe("ABC");
  });

  it("writes amounts in cents with zeros, and N for a negative one", () => {
    expect(aeatAmount(121_000, 17, false)).toBe("00000000000121000");
    expect(aeatAmount(-7_950, 17, true)).toBe("N0000000000007950");
    expect(aeatAmount(0, 17, true)).toBe("00000000000000000");
    expect(() => aeatAmount(-1, 17, false)).toThrow();
    expect(() => aeatAmount(1.5, 17, false)).toThrow();
  });

  it("checks the control letter of a DNI and of a NIE", () => {
    expect(isPersonalTaxId("12345678Z")).toBe(true);
    expect(isPersonalTaxId("12345678A")).toBe(false);
    expect(isPersonalTaxId("X1234567L")).toBe(true);
    expect(isPersonalTaxId("X1234567A")).toBe(false);
    expect(isPersonalTaxId("B12345678")).toBe(false);
    expect(isPersonalTaxId("12345678z")).toBe(false);
  });

  it("refuses a value that does not fit its field", () => {
    expect(() => buildPage(modelo303Page3, modelo303Page3Length, { byNumber: { 17: "100" } })).toThrow();
  });
});

describe("buildModelo303File", () => {
  const boxes = { "07": 100_000, "09": 21_000, "27": 21_000, "28": 29_400, "29": 0, "45": 0, "46": 21_000, "64": 21_000, "66": 21_000, "110": 0, "78": 0, "87": 0, "69": 21_000, "71": 21_000 };
  const file = buildModelo303File({
    year: 2026,
    quarter: 4,
    taxId: "12345678Z",
    name: "Pérez Gómez, Ana",
    boxes,
    noActivity: false,
    developer: { version: "0001", taxId: "Y5818456E" },
  });
  const page1 = file.slice(328, 328 + 1581);
  const page3 = file.slice(328 + 1581, 328 + 1581 + 1017);

  it("wraps the three pages in the header and the closing tag of the layout", () => {
    expect(file.length).toBe(328 + 1581 + 1017 + 823 + 18);
    const did = file.slice(328 + 1581 + 1017, 328 + 1581 + 1017 + 823);
    expect(did.startsWith("<T303DID00>")).toBe(true);
    expect(did.endsWith("</T303DID00>")).toBe(true);
    // SEPA mark "0" (empty) at position 194 of the page: no account is given.
    expect(did.charAt(193)).toBe("0");
    expect(file.startsWith("<T303020264T0000><AUX>")).toBe(true);
    expect(at(file, 93, 4)).toBe("0001");
    expect(at(file, 101, 9)).toBe("Y5818456E");
    expect(at(file, 323, 6)).toBe("</AUX>");
    expect(file.endsWith("</T303020264T0000>")).toBe(true);
  });

  it("puts identity, period and boxes of page 1 at their official positions", () => {
    expect(at(page1, 1, 11)).toBe("<T30301000>");
    expect(at(page1, 13, 1)).toBe("I");
    expect(at(page1, 14, 9)).toBe("12345678Z");
    expect(at(page1, 23, 80)).toBe("PEREZ GOMEZ ANA".padEnd(80, " "));
    expect(at(page1, 103, 6)).toBe("20264T");
    expect(at(page1, 109, 22)).toBe("223222222         2200");
    expect(at(page1, 326, 17)).toBe("00000000000100000");
    expect(at(page1, 343, 5)).toBe("02100");
    expect(at(page1, 348, 17)).toBe("00000000000021000");
    expect(at(page1, 696, 17)).toBe("00000000000021000");
    expect(at(page1, 713, 17)).toBe("00000000000029400");
    expect(at(page1, 1019, 17)).toBe("00000000000021000");
    expect(at(page1, 1570, 12)).toBe("</T30301000>");
  });

  it("puts the result boxes of page 3 at their official positions", () => {
    expect(at(page3, 1, 11)).toBe("<T30303000>");
    expect(at(page3, 199, 17)).toBe("00000000000021000");
    expect(at(page3, 216, 5)).toBe("10000");
    expect(at(page3, 221, 17)).toBe("00000000000021000");
    expect(at(page3, 408, 17)).toBe("00000000000021000");
    expect(at(page3, 425, 1)).toBe(" ");
    expect(at(page3, 1006, 12)).toBe("</T30303000>");
  });

  it("marks a negative quarter as carried forward and writes the sign", () => {
    const negative = buildModelo303File({
      year: 2026,
      quarter: 2,
      taxId: "12345678Z",
      name: "Ana",
      boxes: { "29": 5_000, "45": 5_000, "46": -5_000, "64": -5_000, "66": -5_000, "69": -5_000, "71": -5_000 },
      noActivity: false,
      developer: { version: "0001", taxId: "" },
    });
    const first = negative.slice(328, 328 + 1581);
    expect(at(first, 13, 1)).toBe("C");
    expect(at(first, 1019, 17)).toBe("N0000000000005000");
    // Not the last period: the three year-end marks keep their neutral value.
    expect(at(first, 115, 2)).toBe("  ");
    expect(at(first, 128, 2)).toBe("00");
    expect(negative.startsWith("<T303020262T0000>")).toBe(true);
  });

  it("files an empty quarter as without activity", () => {
    const empty = buildModelo303File({ year: 2026, quarter: 1, taxId: "12345678Z", name: "Ana", boxes: {}, noActivity: true, developer: { version: "0001", taxId: "" } });
    expect(at(empty.slice(328), 13, 1)).toBe("N");
    expect(at(empty.slice(328 + 1581), 425, 1)).toBe("X");
    expect(modelo303DeclarationType(0)).toBe("N");
  });

  it("is plain ISO-8859-1", () => {
    const bytes = aeatFileBytes(buildModelo303File({ year: 2026, quarter: 4, taxId: "12345678Z", name: "Muñoz", boxes, noActivity: false, developer: { version: "0001", taxId: "" } }));
    expect(bytes.length).toBe(file.length);
    expect(bytes[328 + 22 + 2]).toBe(0xd1);
    expect(() => aeatFileBytes("€")).toThrow();
  });
});

describe("buildModelo130File", () => {
  const boxes = { "01": 1_200_000, "02": 300_000, "03": 900_000, "04": 180_000, "05": 50_000, "06": 17_123, "07": 112_877, "12": 112_877, "13": 10_000, "14": 102_877, "15": 0, "17": 102_877, "19": 102_877 };
  const file = buildModelo130File({ year: 2026, quarter: 4, taxId: "X1234567L", surnames: "Pérez Gómez", firstName: "Ana", boxes, developer: { version: "0001", taxId: "Y5818456E" } });
  const page = file.slice(328, 328 + 600);

  it("wraps page 01 in the header and the closing tag of the layout", () => {
    expect(file.length).toBe(328 + 600 + 18);
    expect(file.startsWith("<T130020264T0000><AUX>")).toBe(true);
    expect(file.endsWith("</T130020264T0000>")).toBe(true);
    expect(at(page, 1, 11)).toBe("<T13001000>");
    expect(at(page, 589, 12)).toBe("</T13001000>");
  });

  it("puts identity and boxes at their official positions", () => {
    expect(at(page, 13, 1)).toBe("I");
    expect(at(page, 14, 9)).toBe("X1234567L");
    expect(at(page, 23, 60)).toBe("PEREZ GOMEZ".padEnd(60, " "));
    expect(at(page, 83, 20)).toBe("ANA".padEnd(20, " "));
    expect(at(page, 103, 6)).toBe("20264T");
    expect(at(page, 109, 17)).toBe("00000000001200000");
    expect(at(page, 126, 17)).toBe("00000000000300000");
    expect(at(page, 143, 17)).toBe("00000000000900000");
    expect(at(page, 194, 17)).toBe("00000000000017123");
    expect(at(page, 211, 17)).toBe("00000000000112877");
    expect(at(page, 313, 17)).toBe("00000000000010000");
    expect(at(page, 415, 17)).toBe("00000000000102877");
    expect(at(page, 432, 1)).toBe(" ");
  });

  it("files a negative result as a result to deduct (B): sign kept in [03] and [07], dropped in [14], [17] and [19]", () => {
    const negative = buildModelo130File({
      year: 2026,
      quarter: 4,
      taxId: "12345678Z",
      surnames: "Ruiz",
      firstName: "Eva",
      boxes: { "01": 100_000, "02": 250_000, "03": -150_000, "07": -5_000, "14": -5_000, "17": -5_000, "19": -5_000 },
      developer: { version: "0001", taxId: "" },
    }).slice(328, 928);
    expect(at(negative, 13, 1)).toBe("B");
    expect(at(negative, 143, 17)).toBe("N0000000000150000");
    expect(at(negative, 211, 17)).toBe("N0000000000005000");
    expect(at(negative, 330, 17)).toBe("00000000000005000");
    expect(at(negative, 381, 17)).toBe("00000000000005000");
    expect(at(negative, 415, 17)).toBe("00000000000005000");
  });

  it("files a zero result as N", () => {
    expect(modelo130DeclarationType(0)).toBe("N");
    expect(modelo130DeclarationType(1)).toBe("I");
    expect(modelo130DeclarationType(-1)).toBe("B");
  });
});
