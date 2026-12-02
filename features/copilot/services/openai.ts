import "server-only";

import { copilotMaxOutputTokens, copilotModel, extractAnswer } from "@/features/copilot/prompt";

export type ModelResult = { ok: true; answer: string } | { ok: false; reason: "not-configured" | "failed" };

/**
 * One call to the OpenAI Responses API. Nothing is stored on their side (store: false)
 * and nothing is logged here: not the question, not the answer, not the key.
 */
export async function askModel(input: { instructions: string; input: string }, env: Record<string, string | undefined> = process.env): Promise<ModelResult> {
  const key = (env.OPENAI_API_KEY ?? "").trim();
  if (key === "") {
    return { ok: false, reason: "not-configured" };
  }
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: copilotModel,
        instructions: input.instructions,
        input: input.input,
        max_output_tokens: copilotMaxOutputTokens,
        reasoning: { effort: "none" },
        store: false,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) {
      console.error(`NEVIO AI: the model answered with status ${response.status}.`);
      return { ok: false, reason: "failed" };
    }
    const answer = extractAnswer(await response.json());
    return answer ? { ok: true, answer } : { ok: false, reason: "failed" };
  } catch {
    console.error("NEVIO AI: the model could not be reached.");
    return { ok: false, reason: "failed" };
  }
}
