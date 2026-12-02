import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { parseAmount } from "@/features/finance/csv/amount";
import { parseBookingDate } from "@/features/finance/csv/date";
import { detectCsv } from "@/features/finance/csv/detect";
import { transactionFingerprint, type FingerprintInput } from "@/features/finance/csv/fingerprint";
import { columnMappingSchema } from "@/features/finance/csv/mapping";
import { normalizeDescription } from "@/features/finance/csv/normalize";
import { previewCsv } from "@/features/finance/csv/preview";
import { maxCsvBytes, maxCsvRows, readCsvRows } from "@/features/finance/csv/rows";

const accountId = "11111111-1111-4111-8111-111111111111";
const otherAccountId = "22222222-2222-4222-8222-222222222222";
const amountMapping = { date: "date", description: "label", amount: "amount" };

function bytes(text: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(text);
  const copy = new ArrayBuffer(encoded.byteLength);
  new Uint8Array(copy).set(encoded);
  return copy;
}

function windows1252(text: string): ArrayBuffer {
  const values: number[] = [];
  for (const char of text) {
    if (char === "€") {
      values.push(0x80);
    } else if (char === "é") {
      values.push(0xe9);
    } else {
      values.push(char.charCodeAt(0));
    }
  }
  return Uint8Array.from(values).buffer;
}

function framed(value: string): string {
  return `${Array.from(value).length}:${value}`;
}

function expectedFingerprint(input: FingerprintInput): string {
  const payload = [
    framed(input.accountId),
    input.bookingDate,
    String(input.amountMinor),
    framed(input.normalizedDescription),
    String(input.occurrence),
  ].join("|");
  return createHash("sha256").update(payload, "utf8").digest("hex");
}

describe("amounts", () => {
  it("reads positive and negative amounts, including trailing minus and parentheses", () => {
    expect(parseAmount("-12,50", "comma")).toEqual({ ok: true, minor: -1250 });
    expect(parseAmount("12,50", "comma")).toEqual({ ok: true, minor: 1250 });
    expect(parseAmount("12,50-", "comma")).toEqual({ ok: true, minor: -1250 });
    expect(parseAmount("(12,50)", "comma")).toEqual({ ok: true, minor: -1250 });
    expect(parseAmount("+12.50", "point")).toEqual({ ok: true, minor: 1250 });
  });

  it("reads decimal commas, decimal points, and thousands separators", () => {
    expect(parseAmount("1.234,56")).toEqual({ ok: true, minor: 123456 });
    expect(parseAmount("1,234.56")).toEqual({ ok: true, minor: 123456 });
    expect(parseAmount("1 234,56", "comma")).toEqual({ ok: true, minor: 123456 });
    expect(parseAmount("1\u00a0234,56", "comma")).toEqual({ ok: true, minor: 123456 });
    expect(parseAmount("1.234", "comma")).toEqual({ ok: true, minor: 123400 });
    expect(parseAmount("1,234", "point")).toEqual({ ok: true, minor: 123400 });
  });

  it("strips a currency symbol or code without converting currencies", () => {
    expect(parseAmount("€ 10,00", "comma")).toEqual({ ok: true, minor: 1000 });
    expect(parseAmount("USD 25,50", "comma")).toEqual({ ok: true, minor: 2550 });
    expect(parseAmount("$1,234.56", "point")).toEqual({ ok: true, minor: 123456 });
    expect(parseAmount("12,50EUR", "comma")).toEqual({ ok: true, minor: 1250 });
  });

  it("keeps the rounding boundary that floating point misses", () => {
    expect(Number("0.29") * 100).not.toBe(29);
    expect(Number("19.99") * 100).not.toBe(1999);
    expect(parseAmount("0.29", "point")).toEqual({ ok: true, minor: 29 });
    expect(parseAmount("19,99", "comma")).toEqual({ ok: true, minor: 1999 });
    expect(parseAmount("999999999999.99", "point")).toEqual({ ok: true, minor: 99999999999999 });
    expect(parseAmount("1.005", "point")).toEqual({ ok: false, reason: "invalid" });
    expect(parseAmount("1000000000000.00", "point")).toEqual({ ok: false, reason: "overflow" });
  });

  it("rejects ambiguous and invalid amounts without echoing the text", () => {
    expect(parseAmount("1.234")).toEqual({ ok: false, reason: "ambiguous" });
    expect(parseAmount("1,234")).toEqual({ ok: false, reason: "ambiguous" });
    expect(parseAmount("12.50", "comma")).toEqual({ ok: false, reason: "invalid" });
    expect(parseAmount("(-12,50)", "comma")).toEqual({ ok: false, reason: "invalid" });
    expect(parseAmount("abc", "comma")).toEqual({ ok: false, reason: "invalid" });
    expect(parseAmount("   ")).toEqual({ ok: false, reason: "empty" });
    for (const result of [parseAmount("1.234"), parseAmount("abc", "comma")]) {
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.reason).not.toContain("1.234");
        expect(result.reason).not.toContain("abc");
      }
    }
  });
});

describe("dates", () => {
  it("reads day-first dates and ISO dates as calendar dates", () => {
    expect(parseBookingDate("02/01/2024")).toBe("2024-01-02");
    expect(parseBookingDate("02-01-2024")).toBe("2024-01-02");
    expect(parseBookingDate("02.01.2024")).toBe("2024-01-02");
    expect(parseBookingDate("2024-01-02")).toBe("2024-01-02");
    expect(parseBookingDate("13/01/2024")).toBe("2024-01-13");
    expect(parseBookingDate("29/02/2024")).toBe("2024-02-29");
    expect(parseBookingDate("2000-02-29")).toBe("2000-02-29");
  });

  it("rejects impossible dates and dates that are not day-first", () => {
    expect(parseBookingDate("31/02/2024")).toBeNull();
    expect(parseBookingDate("29/02/2023")).toBeNull();
    expect(parseBookingDate("29/02/1900")).toBeNull();
    expect(parseBookingDate("2024-02-31")).toBeNull();
    expect(parseBookingDate("01/13/2024")).toBeNull();
    expect(parseBookingDate("31/04/2024")).toBeNull();
    expect(parseBookingDate("1/2/2024")).toBeNull();
    expect(parseBookingDate("01/13/24")).toBeNull();
    expect(parseBookingDate("29/02/23")).toBeNull();
    expect(parseBookingDate("2024/01/02")).toBeNull();
    expect(parseBookingDate("")).toBeNull();
  });

  it("reads a two-digit year as 20yy", () => {
    expect(parseBookingDate("02/01/24")).toBe("2024-01-02");
    expect(parseBookingDate("02-01-24")).toBe("2024-01-02");
    expect(parseBookingDate("02.01.24")).toBe("2024-01-02");
    expect(parseBookingDate("01/02/24")).toBe("2024-02-01");
    expect(parseBookingDate("29/02/24")).toBe("2024-02-29");
    expect(parseBookingDate("29/02/00")).toBe("2000-02-29");
    expect(parseBookingDate("01/02/00")).toBe("2000-02-01");
    expect(parseBookingDate("31/02/24")).toBeNull();
    expect(parseBookingDate("01/02-24")).toBeNull();
  });
});

describe("labels", () => {
  it("trims, collapses spaces, and lowercases within 500 characters", () => {
    expect(normalizeDescription("  Café \t NERO  ")).toBe("café nero");
    expect(normalizeDescription(`line\nbreak`)).toBe("line break");
    expect(normalizeDescription("a".repeat(501))).toHaveLength(500);
    expect(normalizeDescription("   ")).toBe("");
  });
});

describe("column mapping", () => {
  it("accepts an amount column or a debit and credit pair", () => {
    expect(columnMappingSchema.safeParse({ date: " date ", description: "label", amount: "amount" }).success).toBe(true);
    expect(
      columnMappingSchema.safeParse({
        date: "date",
        description: "label",
        debit: "debit",
        credit: "credit",
        valueDate: "value",
        balance: "balance",
      }).success,
    ).toBe(true);
  });

  it("rejects a mapping that mixes amount with debit and credit or repeats a column", () => {
    expect(
      columnMappingSchema.safeParse({ date: "date", description: "label", amount: "amount", debit: "debit" }).success,
    ).toBe(false);
    expect(columnMappingSchema.safeParse({ date: "date", description: "date", amount: "amount" }).success).toBe(false);
    expect(columnMappingSchema.safeParse({ date: "date", description: "label" }).success).toBe(false);
  });
});

describe("csv detection", () => {
  it("detects a semicolon file, a comma file, and a tab file", () => {
    const semicolon = detectCsv(bytes("date;label;amount\n02/01/2024;Cafe;12,50\n"));
    expect(semicolon.encoding).toBe("utf-8");
    expect(semicolon.separator).toBe(";");
    expect(semicolon.decimalStyle).toBe("comma");

    const comma = detectCsv(bytes("date,label,amount\n2024-01-02,Coffee,12.50\n"));
    expect(comma.separator).toBe(",");
    expect(comma.decimalStyle).toBe("point");

    const tabs = detectCsv(bytes("date\tlabel\tamount\n01/07/2024\trent\t12,50\n"));
    expect(tabs.separator).toBe("\t");
    expect(tabs.decimalStyle).toBe("comma");
  });

  it("keeps valid UTF-8 and falls back to Windows-1252", () => {
    expect(detectCsv(bytes("date;label;amount\n01/01/2024;café;1,50\n")).encoding).toBe("utf-8");
    const legacy = detectCsv(windows1252("date;label;amount\n01/01/2024;café;€1,50\n"));
    expect(legacy.encoding).toBe("windows-1252");
    expect(legacy.text).toContain("café");
    expect(legacy.text).toContain("€1,50");
  });
});

describe("csv rows", () => {
  it("reads the section 6 fixtures from one European file and one US file", () => {
    const european = [
      "date;label;amount;value;balance",
      "02/01/2024;Transfer to savings;-200,00;;",
      "03/01/2024;Card refund;15,50;04/01/2024;1.000,00",
      "04/01/2024;Euro fee;€ 10,00;;",
      "05/01/2024;Dollar fee;USD 25,50;;",
      "06/01/2024;Boundary;0,29;;",
      "06/01/2024;Boundary;19,99;;",
      "06/01/2024;Boundary;10,995;;",
      "07/01/2024;Thousands;1.234,56;;",
      ";Missing date;10,00;;",
      "32/01/2024;Impossible;10,00;;",
      "08/01/2024;Zero;0,00;;",
    ].join("\n");
    const read = readCsvRows(bytes(european), {
      accountId,
      mapping: { ...amountMapping, valueDate: "value", balance: "balance" },
    });

    expect(read.accepted.map((row) => [row.bookingDate, row.amountMinor, row.normalizedDescription])).toEqual([
      ["2024-01-02", -20000, "transfer to savings"],
      ["2024-01-03", 1550, "card refund"],
      ["2024-01-04", 1000, "euro fee"],
      ["2024-01-05", 2550, "dollar fee"],
      ["2024-01-06", 29, "boundary"],
      ["2024-01-06", 1999, "boundary"],
      ["2024-01-07", 123456, "thousands"],
    ]);
    expect(read.accepted[1]?.valueDate).toBe("2024-01-04");
    expect(read.accepted[1]?.balanceMinor).toBe(100000);
    expect(read.accepted.every((row) => !("category" in row))).toBe(true);
    expect(read.rejected.map((row) => row.reason)).toEqual([
      "The amount is invalid.",
      "The date is missing.",
      "The date is invalid.",
      "The amount is zero.",
    ]);
    for (const row of read.rejected) {
      expect(row.reason).not.toContain("10,995");
      expect(row.reason).not.toContain("Missing date");
      expect(row.reason).not.toContain("Impossible");
      expect(row.reason).not.toContain("10,00");
    }

    const unitedStates = readCsvRows(bytes('date,label,amount\n2024-02-02,Coffee,"1,234.56"\n'), {
      accountId,
      mapping: amountMapping,
    });
    expect(unitedStates.accepted.map((row) => row.amountMinor)).toEqual([123456]);
    expect(unitedStates.rejected).toEqual([]);
  });

  it("gives the same fingerprints when the same file is read twice", () => {
    const file = bytes("date;label;amount\n01/03/2024;Rent;100,00\n02/03/2024;Market;12,50\n");
    const first = readCsvRows(file, { accountId, mapping: amountMapping });
    const second = readCsvRows(file, { accountId, mapping: amountMapping });
    expect(first.accepted.map((row) => row.fingerprint)).toEqual(second.accepted.map((row) => row.fingerprint));
    expect(new Set(first.accepted.map((row) => row.fingerprint)).size).toBe(2);
  });

  it("keeps two identical same-day payments under different fingerprints", () => {
    const file = bytes(
      ["date;label;amount", "01/03/2024;Rent;10,00", ";Rent;10,00", "01/03/2024;Rent;10,00", "02/03/2024;Rent;10,00"].join(
        "\n",
      ),
    );
    const read = readCsvRows(file, { accountId, mapping: amountMapping });
    expect(read.accepted).toHaveLength(3);
    expect(read.accepted[0]?.fingerprint).not.toBe(read.accepted[1]?.fingerprint);
    expect(read.accepted[0]?.fingerprint).toBe(
      expectedFingerprint({
        accountId,
        bookingDate: "2024-03-01",
        amountMinor: 1000,
        normalizedDescription: "rent",
        occurrence: 1,
      }),
    );
    expect(read.accepted[1]?.fingerprint).toBe(
      expectedFingerprint({
        accountId,
        bookingDate: "2024-03-01",
        amountMinor: 1000,
        normalizedDescription: "rent",
        occurrence: 2,
      }),
    );
    expect(read.accepted[2]?.fingerprint).toBe(
      expectedFingerprint({
        accountId,
        bookingDate: "2024-03-02",
        amountMinor: 1000,
        normalizedDescription: "rent",
        occurrence: 1,
      }),
    );
    expect(read.accepted[0]?.fingerprint).not.toBe(
      transactionFingerprint({
        accountId: otherAccountId,
        bookingDate: "2024-03-01",
        amountMinor: 1000,
        normalizedDescription: "rent",
        occurrence: 1,
      }),
    );
    expect(read.rejected).toEqual([{ line: 3, reason: "The date is missing." }]);
  });

  it("reads debit and credit columns, quoted labels, and a Windows-1252 euro", () => {
    const split = readCsvRows(
      bytes(
        ["date;label;debit;credit", "01/06/2024;Salary;0,00;1.500,00", "01/06/2024;Shop;12,50;", "01/06/2024;Both;1,00;2,00", "01/06/2024;Nothing;0,00;0,00", "01/06/2024;Blank;;"].join(
          "\n",
        ),
      ),
      { accountId, mapping: { date: "date", description: "label", debit: "debit", credit: "credit" } },
    );
    expect(split.accepted.map((row) => row.amountMinor)).toEqual([150000, -1250]);
    expect(split.rejected.map((row) => row.reason)).toEqual([
      "The debit and credit amounts conflict.",
      "The amount is zero.",
      "The amount is missing.",
    ]);

    const quoted = readCsvRows(bytes('date;label;amount\n01/02/2024;"Smith; Ana";12,50\n'), {
      accountId,
      mapping: amountMapping,
    });
    expect(quoted.accepted[0]?.normalizedDescription).toBe("smith; ana");
    expect(quoted.accepted[0]?.amountMinor).toBe(1250);

    const legacy = readCsvRows(windows1252("date;label;amount\n01/01/2024;café;€1,50\n"), {
      accountId,
      mapping: amountMapping,
    });
    expect(legacy.accepted[0]?.normalizedDescription).toBe("café");
    expect(legacy.accepted[0]?.originalDescription).toBe("café");
    expect(legacy.accepted[0]?.amountMinor).toBe(150);
  });

  it("rejects a file past 5 MB or 10,000 data rows before accepting any row", () => {
    const oversized = readCsvRows(new ArrayBuffer(maxCsvBytes + 1), { accountId, mapping: amountMapping });
    expect(oversized).toEqual({
      accepted: [],
      rejected: [{ line: 1, reason: "The file is larger than 5 MB." }],
    });

    const exact = new ArrayBuffer(maxCsvBytes);
    new Uint8Array(exact).fill(0x20);
    const atLimit = readCsvRows(exact, { accountId, mapping: amountMapping });
    expect(atLimit.accepted).toEqual([]);
    expect(atLimit.rejected.map((row) => row.reason)).not.toContain("The file is larger than 5 MB.");

    const tooMany = readCsvRows(bytes(["date;label;amount", ...Array.from({ length: maxCsvRows + 1 }, () => "01/01/2024;item;1,00")].join("\n")), {
      accountId,
      mapping: amountMapping,
    });
    expect(tooMany).toEqual({
      accepted: [],
      rejected: [{ line: 1, reason: "The file has more than 10,000 rows." }],
    });
  });

  it("accepts 10,000 data rows and ignores a trailing blank line", () => {
    const file = bytes(
      ["date;label;amount", ...Array.from({ length: maxCsvRows }, () => "01/01/2024;item;1,00"), ""].join("\n"),
    );
    const read = readCsvRows(file, { accountId, mapping: amountMapping });
    expect(read.rejected).toEqual([]);
    expect(read.accepted).toHaveLength(maxCsvRows);
    expect(read.accepted[0]?.fingerprint).not.toBe(read.accepted[1]?.fingerprint);
    expect(new Set(read.accepted.map((row) => row.fingerprint)).size).toBe(maxCsvRows);
  });

  it("ignores lines above the first header that contains every mapped column", () => {
    const file = bytes(
      ["01/01/2024;Should not import;99,00", "Bank export", "date;label;amount", "02/01/24;Cafe;12,50"].join("\n"),
    );
    const read = readCsvRows(file, { accountId, mapping: amountMapping });
    expect(read.rejected).toEqual([]);
    expect(read.accepted.map((row) => [row.line, row.bookingDate, row.amountMinor, row.normalizedDescription])).toEqual([
      [4, "2024-01-02", 1250, "cafe"],
    ]);
  });

  it("does not treat a header past the first 30 non-empty lines as the header", () => {
    const file = bytes(
      [...Array.from({ length: 30 }, (_, index) => `note ${index}`), "date;label;amount", "01/01/2024;item;1,00"].join("\n"),
    );
    const read = readCsvRows(file, { accountId, mapping: amountMapping });
    expect(read.accepted).toEqual([]);
    expect(read.rejected).toEqual([{ line: 1, reason: "A mapped column is missing." }]);
  });
});

describe("csv preview", () => {
  it("guesses the header after a title and returns five example rows", () => {
    const file = bytes(
      [
        "My bank",
        "01/01/2024;Ignore me;9,00",
        "date;label;amount",
        ...Array.from({ length: 7 }, (_, index) => `0${index + 1}/02/2024;Item ${index};1,00`),
      ].join("\n"),
    );
    const preview = previewCsv(file);
    expect(preview.ok).toBe(true);
    if (preview.ok) {
      expect(preview.preview.headerLine).toBe(3);
      expect(preview.preview.columns).toEqual(["date", "label", "amount"]);
      expect(preview.preview.samples).toHaveLength(5);
      expect(preview.preview.samples[0]).toEqual(["01/02/2024", "Item 0", "1,00"]);
      expect(preview.preview.samples[4]).toEqual(["05/02/2024", "Item 4", "1,00"]);
    }
  });

  it("rejects a file larger than 5 MB without echoing its contents", () => {
    const preview = previewCsv(new ArrayBuffer(maxCsvBytes + 1));
    expect(preview).toEqual({ ok: false, reason: "The file is larger than 5 MB." });
  });
});
