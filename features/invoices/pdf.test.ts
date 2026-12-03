import { describe, expect, it } from "vitest";
import { buildInvoicePdf, wrapText } from "@/features/invoices/pdf";

const measure = (value: string) => value.length;

describe("wrapText", () => {
  it("breaks at spaces and cuts a word longer than the line", () => {
    expect(wrapText("uno dos tres", 7, measure)).toEqual(["uno dos", "tres"]);
    expect(wrapText("abcdefghij kl", 4, measure)).toEqual(["abcd", "efgh", "ij", "kl"]);
    expect(wrapText("", 4, measure)).toEqual([""]);
  });
});

describe("buildInvoicePdf", () => {
  const input = {
    title: "Factura",
    header: ["Número: 2026-0001", "Fecha: 3 dic 2026"],
    reference: [],
    issuerTitle: "Emisor",
    issuer: ["Ana Prueba", "NIF: 12345678Z"],
    clientTitle: "Cliente",
    client: ["Cliente SL", "NIF: B12345678"],
    columns: ["Descripción", "Cantidad", "Precio unitario", "IVA", "Importe"] as const,
    rows: [{ description: "Consultoría", quantity: "1", unitPrice: "1.000,00 €", vat: "21 %", amount: "1.000,00 €" }],
    totals: [{ label: "A cobrar", value: "1.060,00 €", strong: true }],
    notes: [],
  };

  it("writes a PDF file", async () => {
    const bytes = await buildInvoicePdf(input);
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  });

  it("does not fail on characters the font does not have, or on fifty lines", async () => {
    const rows = Array.from({ length: 50 }, (_, index) => ({ ...input.rows[0]!, description: `Línea ${index + 1} 😀 日本語` }));
    const bytes = await buildInvoicePdf({ ...input, rows });
    expect(bytes.length).toBeGreaterThan(1000);
  });
});
