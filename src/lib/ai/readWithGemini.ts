import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import { AI_SETTINGS } from "./aiSettings";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

type GeminiResponse = { candidates?: { content?: { parts?: { text?: string }[] } }[] };

/** Gemini's free tier often answers 503 "high demand" for a moment; two short, growing waits get past most of those. */
async function postWithRetry(url: string, apiKey: string, body: string, signal: AbortSignal): Promise<Response> {
  const send = () => fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": apiKey }, signal, body });
  let response = await send();
  for (const waitMs of [1500, 3000]) {
    if (response.status !== 503) return response;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    response = await send();
  }
  return response;
}

/**
 * Reads the garment with a Google Gemini vision model on its free tier (`GEMINI_API_KEY`; model `GEMINI_VISION_MODEL`,
 * default `gemini-3.5-flash-lite`, free with image input as of 2026-12-15). Ported from the Uran codebase.
 */
export async function readWithGemini(photo: EncodedPhoto, apiKey: string, signal?: AbortSignal): Promise<unknown> {
  const model = process.env.GEMINI_VISION_MODEL?.trim() || "gemini-3.5-flash-lite";
  const schema: Record<string, unknown> = { ...z.toJSONSchema(teePhotoReadingSchema) };
  delete schema.$schema;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: TEE_PHOTO_PROMPT }] },
    contents: [{ role: "user", parts: [{ inlineData: { mimeType: photo.mediaType, data: photo.data } }, { text: "Read this garment." }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseJsonSchema: schema },
  });
  const deadline = AbortSignal.timeout(AI_SETTINGS.hostedTimeoutMs);
  let response: Response;
  try {
    response = await postWithRetry(url, apiKey, body, signal ? AbortSignal.any([signal, deadline]) : deadline);
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AiError(deadline.aborted ? "busy" : "not_configured", 503);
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
