import { describe, expect, it } from "vitest";
import { buildDossier, dossierFileName, dossierSummary, euros, eurosText, spanishDate } from "@/features/taxes/dossier";

const names = (zip: Uint8Array) => {
  const text = new TextDecoder("latin1").decode(zip);
  return [...text.matchAll(/(LEEME\.txt|Libros[^\x00]*?\.xlsx|modelo-30?3?4?9?-\dT\.csv|facturas\/[^\x00]*?\.pdf)/g)].map((m) => m[1]);
};

describe("dossier for the gestor", () => {
  it("formats euros the Spanish way", () => {
    expect(euros(123456)).toBe("1234,56");
    expect(euros(-5)).toBe("-0,05");
  });

  it("holds the readme, the books, both summaries and the invoices", () => {
    const zip = buildDossier({
      year: 2026,
      quarter: 2,
      generatedOn: "2026-07-05",
      books: { fileName: "Libros-2026-2T.xlsx", bytes: new Uint8Array([1, 2, 3]) },
      estimate303: null,
      summary349: { operators: [{ key: "S", vatNumber: "FR123", name: "=Client", country: "FR", baseMinor: 10000, invoices: 1 }], totalMinor: 10000, withSpanishVat: 0, acquisitionsWithoutVatNumber: 0 },
      invoices: [{ fileName: "Factura-2026-0003.pdf", bytes: new Uint8Array([4]) }],
    });
    const found = names(zip);
    expect(found).toContain("LEEME.txt");
    expect(found).toContain("Libros-2026-2T.xlsx");
    expect(found).toContain("modelo-303-2T.csv");
    expect(found).toContain("modelo-349-2T.csv");
    expect(found).toContain("facturas/Factura-2026-0003.pdf");
    // A name that starts like a formula is neutralised.
    expect(new TextDecoder().decode(zip)).toContain("'=Client");
    expect(dossierFileName(2026, 2)).toBe("NEVIO-dossier-2026-2T.zip");
  });

  it("opens the readme with a summary a gestor reads at once", () => {
    expect(eurosText(123456)).toBe("1.234,56 €");
    expect(spanishDate("2027-01-30")).toBe("30 de enero de 2027");
    const lines = dossierSummary({
      estimate303: null,
      summary349: { operators: [], totalMinor: 0, withSpanishVat: 0, acquisitionsWithoutVatNumber: 0 },
      invoices: [],
      dueOn: "2027-01-30",
    });
    expect(lines).toContain("- Modelo 303 (IVA): sin estimación para este trimestre.");
    expect(lines).toContain("- Modelo 349: ninguna operación intracomunitaria registrada en el trimestre.");
    expect(lines).toContain("- Plazo para presentar el 303: hasta el 30 de enero de 2027.");
  });
});
