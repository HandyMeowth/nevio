export const maxDocumentBytes = 4 * 1024 * 1024;

export const documentTypes = ["application/pdf", "image/jpeg", "image/png"] as const;
export type DocumentType = (typeof documentTypes)[number];

const extensions: Record<DocumentType, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  return bytes.length >= signature.length && signature.every((value, index) => bytes[index] === value);
}

/** The type is read from the first bytes of the file, never from what the browser says. */
export function detectDocumentType(bytes: Uint8Array): DocumentType | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return "application/pdf";
  }
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg";
  }
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  return null;
}

/** A display name without folders or control characters, at most 120 characters. */
export function cleanFileName(raw: string, type: DocumentType): string {
  const lastSegment = raw.split(/[/\\]/).pop() ?? "";
  const cleaned = lastSegment
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120)
    .trim();
  return cleaned === "" || cleaned === "." || cleaned === ".." ? `document.${extensions[type]}` : cleaned;
}

export type UploadCheck =
  | { ok: true; fileName: string; mimeType: DocumentType; sizeBytes: number }
  | { ok: false; reason: "empty" | "too-large" | "type" };

export function checkUpload(input: { name: string; bytes: Uint8Array }): UploadCheck {
  if (input.bytes.length === 0) {
    return { ok: false, reason: "empty" };
  }
  if (input.bytes.length > maxDocumentBytes) {
    return { ok: false, reason: "too-large" };
  }
  const mimeType = detectDocumentType(input.bytes);
  if (!mimeType) {
    return { ok: false, reason: "type" };
  }
  return { ok: true, fileName: cleanFileName(input.name, mimeType), mimeType, sizeBytes: input.bytes.length };
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

/** A Content-Disposition value that is safe for any file name. */
export function attachmentHeader(fileName: string): string {
  const ascii = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}
