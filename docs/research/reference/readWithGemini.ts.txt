import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";

type GeminiResponse = { candidates?: { content?: { parts?: { text?: string }[] } }[] };

/** Gemini's free tier often answers 503 "high demand" for a moment; two short, growing waits get past most of those. */
async function postWithRetry(url: string, apiKey: string, body: string, signal?: AbortSignal): Promise<Response> {
  const send = () => fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": apiKey }, signal, body });
  let response = await send();
  for (const waitMs of [1500, 3000]) {
    if (response.status !== 503) return response;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    response = await send();
  }
  return response;
}

/** What to ask: the system prompt, the zod schema the JSON answer must follow, and the user line sent with the photo. */
export type GeminiTask = { prompt: string; schema: z.ZodType; ask: string };

/** Reads a garment photo with a Google Gemini vision model (free tier); used when `GEMINI_API_KEY` is set and no Claude key is. */
export async function readWithGemini(photo: EncodedPhoto, apiKey: string, task: GeminiTask, signal?: AbortSignal): Promise<unknown> {
  const model = process.env.GEMINI_VISION_MODEL?.trim() || "gemini-3.5-flash-lite";
  const schema: Record<string, unknown> = { ...z.toJSONSchema(task.schema) };
  delete schema.$schema;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: task.prompt }] },
    contents: [
      {
        role: "user",
        parts: [{ inlineData: { mimeType: photo.mediaType, data: photo.data } }, { text: task.ask }],
      },
    ],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseJsonSchema: schema },
  });
  let response: Response;
  try {
    response = await postWithRetry(url, apiKey, body, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AiError("not_configured", 503);
  }

  if (response.status === 401 || response.status === 403) throw new AiError("not_configured", 503);
  if (response.status === 429 || response.status >= 500) throw new AiError("busy", 503);
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (detail.includes("API_KEY_INVALID")) throw new AiError("not_configured", 503);
    throw new AiError("bad_image", 400);
  }

  const result = (await response.json().catch(() => null)) as GeminiResponse | null;
  const text = result?.candidates?.[0]?.content?.parts?.find((part) => part.text)?.text;
  if (!text) throw new AiError("unreadable", 502);
  try {
    return JSON.parse(text);
  } catch {
    throw new AiError("unreadable", 502);
  }
}
