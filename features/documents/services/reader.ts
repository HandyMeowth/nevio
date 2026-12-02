import "server-only";

import { extractAnswer } from "@/features/copilot/prompt";
import type { DocumentType } from "@/features/documents/files";
import { documentReadingInstructions, documentReadingModel, documentReadingSchema, parseDocumentReading, type DocumentReading } from "@/features/documents/reading";

export type ReaderResult = { ok: true; reading: DocumentReading } | { ok: false; reason: "not-configured" | "failed" };

/**
 * Sends one document to the OpenAI Responses API and gets back the agreed JSON shape.
 * Nothing is stored on their side (store: false) and nothing is logged here.
 */
export async function readWithModel(
  input: { bytes: Uint8Array; mimeType: DocumentType; fileName: string },
  env: Record<string, string | undefined> = process.env,
): Promise<ReaderResult> {
  const key = (env.OPENAI_API_KEY ?? "").trim();
  if (key === "") {
    return { ok: false, reason: "not-configured" };
  }
  const dataUrl = `data:${input.mimeType};base64,${Buffer.from(input.bytes).toString("base64")}`;
  const document =
    input.mimeType === "application/pdf"
      ? { type: "input_file", filename: "document.pdf", file_data: dataUrl }
      : { type: "input_image", image_url: dataUrl, detail: "high" };
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: documentReadingModel,
        instructions: documentReadingInstructions,
        input: [{ role: "user", content: [{ type: "input_text", text: "Transcribe this document into the answer format." }, document] }],
        text: { format: { type: "json_schema", name: "document_reading", schema: documentReadingSchema, strict: true } },
        max_output_tokens: 400,
        reasoning: { effort: "none" },
        store: false,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    });
    if (!response.ok) {
      console.error(`NEVIO document reading: the model answered with status ${response.status}.`);
      return { ok: false, reason: "failed" };
    }
    const text = extractAnswer(await response.json());
    const reading = text ? parseDocumentReading(text) : null;
    return reading ? { ok: true, reading } : { ok: false, reason: "failed" };
  } catch {
    console.error("NEVIO document reading: the model could not be reached.");
    return { ok: false, reason: "failed" };
  }
}
