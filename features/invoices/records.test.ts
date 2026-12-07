import { describe, expect, it } from "vitest";
import { altaHashInput, anulacionHashInput, buildAltaChain, checkChain, recordAmount, recordDate, sha256Upper } from "@/features/invoices/records";

// The three worked examples of the AEAT hash specification, v0.1.2.
const first = { issuerTaxId: "89890001K", seriesNumber: "12345678/G33", issueDate: "01-01-2024", invoiceType: "F1", vatTotal: "12.35", total: "123.45", previousHash: null, generatedAt: "2024-01-01T19:20:30+01:00" };
const firstHash = "3C464DAF61ACB827C65FDA19F352A4E3BDC2C640E9E9FC4CC058073F38F12F60";
const secondHash = "F7B94CFD8924EDFF273501B01EE5153E4CE8F259766F88CF6ACB8935802A2B97";

describe("invoicing records", () => {
  it("matches the AEAT worked examples", () => {
    expect(sha256Upper(altaHashInput(first))).toBe(firstHash);
    expect(sha256Upper(altaHashInput({ ...first, seriesNumber: "12345679/G34", previousHash: firstHash, generatedAt: "2024-01-01T19:20:35+01:00" }))).toBe(secondHash);
    expect(
      sha256Upper(anulacionHashInput({ issuerTaxId: "89890001K", seriesNumber: "12345679/G34", issueDate: "01-01-2024", previousHash: secondHash, generatedAt: "2024-01-01T19:20:40+01:00" })),
    ).toBe("177547C0D57AC74748561D054A9CEC14B4C4EA23D1BEFD6F2E69E3A388F90C68");
  });

  it("finds a changed record in the chain", () => {
    const chain = buildAltaChain([
      { issuerTaxId: "12345678Z", seriesNumber: "2026-0001", issueDate: "2026-03-01", invoiceType: "F1", vatMinor: 2100, totalMinor: 12100, generatedAt: "2026-03-01T10:00:00+01:00" },
      { issuerTaxId: "12345678Z", seriesNumber: "2026-0002", issueDate: "2026-04-01", invoiceType: "F1", vatMinor: 10500, totalMinor: 60500, generatedAt: "2026-04-01T10:00:00+02:00" },
    ]);
    expect(checkChain(chain)).toMatchObject({ records: 2, intact: true, brokenAt: null });
    expect(checkChain([chain[0], { ...chain[1], total: "605.01" }])).toMatchObject({ intact: false, brokenAt: 2 });
    expect(checkChain([chain[1]])).toMatchObject({ intact: false, brokenAt: 2 });
  });

  it("writes dates and amounts as the database does", () => {
    expect(recordDate("2026-03-01")).toBe("01-03-2026");
    expect(recordAmount(12100)).toBe("121.00");
    expect(recordAmount(-505)).toBe("-5.05");
  });
});
