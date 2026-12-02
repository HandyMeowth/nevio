import { describe, expect, it } from "vitest";
import { attachmentHeader, checkUpload, cleanFileName, detectDocumentType, isUuid, maxDocumentBytes } from "@/features/documents/files";

const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]);
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

describe("detectDocumentType", () => {
  it("reads the type from the first bytes", () => {
    expect(detectDocumentType(pdf)).toBe("application/pdf");
    expect(detectDocumentType(jpeg)).toBe("image/jpeg");
    expect(detectDocumentType(png)).toBe("image/png");
  });

  it("refuses anything else, whatever its name", () => {
    expect(detectDocumentType(new TextEncoder().encode("<html><script>"))).toBeNull();
    expect(detectDocumentType(new TextEncoder().encode("MZ executable"))).toBeNull();
    expect(detectDocumentType(new Uint8Array([0x25, 0x50]))).toBeNull();
    expect(detectDocumentType(new Uint8Array())).toBeNull();
  });
});

describe("cleanFileName", () => {
  it("keeps a normal name", () => {
    expect(cleanFileName("Factura 2026-11 Año.pdf", "application/pdf")).toBe("Factura 2026-11 Año.pdf");
  });

  it("drops folders and control characters", () => {
    expect(cleanFileName("C:\\Users\\me\\ticket.jpg", "image/jpeg")).toBe("ticket.jpg");
    expect(cleanFileName("../../etc/passwd", "application/pdf")).toBe("passwd");
    expect(cleanFileName("a\u0000b\r\nc.png", "image/png")).toBe("a b c.png");
  });

  it("falls back to a neutral name and cuts long names", () => {
    expect(cleanFileName("   ", "image/png")).toBe("document.png");
    expect(cleanFileName("folder/", "application/pdf")).toBe("document.pdf");
    expect(cleanFileName("..", "image/jpeg")).toBe("document.jpg");
    expect(cleanFileName("x".repeat(300), "application/pdf")).toHaveLength(120);
  });
});

describe("checkUpload", () => {
  it("accepts a PDF and reports its real type and size", () => {
    expect(checkUpload({ name: "invoice.exe", bytes: pdf })).toEqual({ ok: true, fileName: "invoice.exe", mimeType: "application/pdf", sizeBytes: 8 });
  });

  it("refuses an empty file, a large file and an unknown type", () => {
    expect(checkUpload({ name: "a.pdf", bytes: new Uint8Array() })).toEqual({ ok: false, reason: "empty" });
    const large = new Uint8Array(maxDocumentBytes + 1);
    large.set(pdf);
    expect(checkUpload({ name: "a.pdf", bytes: large })).toEqual({ ok: false, reason: "too-large" });
    expect(checkUpload({ name: "a.pdf", bytes: new TextEncoder().encode("hello") })).toEqual({ ok: false, reason: "type" });
  });
});

describe("helpers", () => {
  it("recognizes a uuid", () => {
    expect(isUuid("10000000-0000-4000-8000-000000000001")).toBe(true);
    expect(isUuid("10000000-0000-4000-8000-00000000000")).toBe(false);
    expect(isUuid("../10000000-0000-4000-8000-000000000001")).toBe(false);
  });

  it("builds a download header that cannot be broken by the name", () => {
    expect(attachmentHeader('fac"tura\\ año.pdf')).toBe("attachment; filename=\"fac_tura_ a_o.pdf\"; filename*=UTF-8''fac%22tura%5C%20a%C3%B1o.pdf");
  });
});
