import { describe, expect, it } from "vitest";
import { openToken, readTokenKey, sealToken } from "@/features/mail/crypto";
import { gmailQuery, proposeInvoices, type MailAttachment } from "@/features/mail/match";

const pdf = (id: string, date: string): MailAttachment => ({ messageId: id, attachmentId: "a", fileName: `${id}.pdf`, from: "billing@x.com", subject: "Invoice", date, sizeBytes: 1000 });
const expense = (id: string, bookingDate: string) => ({ id, supplier: "Vercel", bookingDate, amountMinor: -2000 });

describe("proposeInvoices", () => {
  it("takes one PDF for each email, the invoice before its receipt", () => {
    const receipt = { ...pdf("m1", "2026-12-02"), attachmentId: "r", fileName: "Receipt-2777.pdf" };
    const invoice = { ...pdf("m1", "2026-12-02"), attachmentId: "i", fileName: "Invoice-0006.pdf" };
    const pairs = proposeInvoices([expense("a", "2026-12-02"), expense("b", "2026-12-02")], [receipt, invoice]);
    expect(pairs.map((p) => p.attachment.fileName)).toEqual(["Invoice-0006.pdf"]);
  });

  it("pairs each payment with the closest PDF, once", () => {
    const pairs = proposeInvoices([expense("nov", "2026-11-26"), expense("oct", "2026-10-26")], [pdf("m1", "2026-10-27"), pdf("m2", "2026-11-26"), pdf("m3", "2026-06-01")]);
    expect(pairs.map((p) => [p.expense.id, p.attachment.messageId])).toEqual([
      ["nov", "m2"],
      ["oct", "m1"],
    ]);
  });

  it("proposes nothing outside the window", () => {
    expect(proposeInvoices([expense("nov", "2026-11-26")], [pdf("m1", "2026-12-20"), pdf("m2", "2026-11-10")])).toEqual([]);
  });
});

describe("gmailQuery", () => {
  it("searches PDFs of the supplier's first word around the year", () => {
    expect(gmailQuery("Vercel inc.", 2026)).toBe('"Vercel" has:attachment filename:pdf after:2025/12/20 before:2027/01/15');
    expect(gmailQuery("Ab", 2026)).toBeNull();
  });
});

describe("token sealing", () => {
  const key = readTokenKey(Buffer.alloc(32, 7).toString("base64"))!;
  it("opens what it sealed, and nothing else", () => {
    const sealed = sealToken("refresh-token", key);
    expect(sealed).not.toContain("refresh-token");
    expect(openToken(sealed, key)).toBe("refresh-token");
    expect(openToken(sealed, readTokenKey(Buffer.alloc(32, 8).toString("base64"))!)).toBeNull();
    expect(openToken(sealed.slice(0, -2) + "xx", key)).toBeNull();
    expect(readTokenKey("short")).toBeNull();
  });
});
