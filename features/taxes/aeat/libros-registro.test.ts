import { describe, expect, it } from "vitest";
import { buildLibrosRegistro, headerRows, issuedColumns, issuedRows, receivedColumns, receivedRows, type BookExpense, type BookInvoice } from "@/features/taxes/aeat/libros-registro";
import { crc32, dateSerial } from "@/features/taxes/aeat/xlsx";

const activity = { type: "05" as const, iae: "0751" };
const year = { from: "2026-01-01", to: "2026-12-31" };

const invoice: BookInvoice = {
  series: "2026",
  number: 3,
  issueDate: "2026-04-15",
  rectifying: false,
  client: { taxId: "B12345678", legalName: "Estudio Norte SL" },
  withholdingPercent: 15,
  withholdingMinor: 15000,
  lines: [{ vatTreatment: "rate_21", amountMinor: 100000 }],
};

const expense: BookExpense = {
  bookingDate: "2026-05-02",
  amountMinor: -12100,
  currency: "EUR",
  category: "telecom_software",
  vatTreatment: "rate_21",
  description: "Movistar fibra",
  supplierTaxId: "A28015865",
  supplierInvoiceNumber: "TF-2026-0042",
};

describe("AEAT record books", () => {
  it("has the 36 and 42 columns of the AEAT template", () => {
    expect(issuedColumns).toHaveLength(36);
    expect(receivedColumns).toHaveLength(42);
    const head = headerRows(issuedColumns);
    expect(head.rows[0][0]).toBe("Autoliquidación");
    expect(head.rows[1][0]).toBe("Ejercicio");
    expect(head.rows[0][35]).toBe("Referencia Externa");
    expect(head.merges).toContain("A1:B1");
    expect(head.merges).toContain("F1:F2");
    expect(head.merges).toContain("AA1:AD1");
    expect(headerRows(receivedColumns).merges).toContain("AG1:AJ1");
  });

  it("writes an issued invoice with its VAT and withholding", () => {
    const [row] = issuedRows([invoice], activity, year);
    expect(row).toHaveLength(36);
    expect(row.slice(0, 8)).toEqual([{ whole: 2026 }, "2T", "A", "05", "0751", "F1", "I01", { decimal: 1000 }]);
    expect(row[15]).toBe("B12345678");
    expect(row.slice(17, 24)).toEqual(["01", "S1", "", { decimal: 1210 }, { decimal: 1000 }, { decimal: 21 }, { decimal: 210 }]);
    expect(row.slice(30, 32)).toEqual([{ decimal: 15 }, { decimal: 150 }]);
  });

  it("marks an EU client with an untaxed line as not subject by place rules", () => {
    const [row] = issuedRows([{ ...invoice, client: { taxId: "FR40303265045", legalName: "Atelier", country: "FR" }, withholdingMinor: 0, lines: [{ vatTreatment: "no_vat", amountMinor: 50000 }] }], activity, year);
    expect(row[13]).toBe("02");
    expect(row[18]).toBe("N2");
    expect(row[22]).toBeNull();
    expect(row[30]).toBeNull();
  });

  it("writes a payment with its supplier, and counts the ones missing it", () => {
    const book = receivedRows([expense, { ...expense, supplierTaxId: null }, { ...expense, vatTreatment: null }, { ...expense, category: "groceries" }], activity, year);
    expect(book.rows).toHaveLength(2);
    expect(book.missingSupplier).toBe(1);
    expect(book.missingVat).toBe(1);
    const row = book.rows[0];
    expect(row).toHaveLength(42);
    expect(row.slice(5, 8)).toEqual(["F1", "G22", { decimal: 100 }]);
    expect(row[10]).toBe("TF-2026-0042");
    expect(row[13]).toBe("1");
    expect(row[17]).toBe("A28015865");
    expect(row.slice(25, 30)).toEqual([{ decimal: 121 }, { decimal: 100 }, { decimal: 21 }, { decimal: 21 }, { decimal: 21 }]);
  });

  it("writes a contribution without invoice in its own numbering", () => {
    const book = receivedRows([{ ...expense, category: "social_contribution", vatTreatment: null, amountMinor: -29400, supplierTaxId: null, supplierInvoiceNumber: null }], activity, year);
    expect(book.missingSupplier).toBe(0);
    expect(book.rows[0].slice(5, 8)).toEqual(["SF", "G45", { decimal: 294 }]);
  });

  it("builds a type T file up to the end of the quarter", () => {
    const books = buildLibrosRegistro({ year: 2026, quarter: 1, taxId: "12345678Z", surnames: "García López", firstName: "Ana", activity, invoices: [invoice], expenses: [expense] });
    expect(books.fileName).toBe("202612345678ZTGarcía López, Ana.xlsx");
    expect(books.issued).toBe(0);
    const full = buildLibrosRegistro({ year: 2026, quarter: 4, taxId: "12345678Z", surnames: "García López", firstName: "Ana", activity, invoices: [invoice], expenses: [expense] });
    expect(full.issued).toBe(1);
    expect(full.received).toBe(1);
    expect([...full.bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
  });

  it("uses the standard CRC32 and spreadsheet date numbers", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    expect(dateSerial("2026-01-01")).toBe(46023);
  });
});
