import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import { AI_SETTINGS } from "./aiSettings";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

type GroqResponse = { choices?: { message?: { content?: string | null } }[] };

/** Groq's JSON mode takes the shape from the prompt, so the schema is written into it. */
const GROQ_PROMPT = `${TEE_PHOTO_PROMPT}\n\nAnswer with one JSON object that follows this JSON schema:\n${JSON.stringify(z.toJSONSchema(teePhotoReadingSchema))}`;

/**
 * Reads the garment with a Groq-hosted vision model on its free plan (`GROQ_API_KEY`; model `GROQ_VISION_MODEL`, default
 * `qwen/qwen3.8-27b`, Groq's one general vision model as of 2026-12-15, in preview). JSON mode, with any thinking stripped.
 */
export async function readWithGroq(photo: EncodedPhoto, apiKey: string, signal?: AbortSignal): Promise<unknown> {
  const model = process.env.GROQ_VISION_MODEL?.trim() || "qwen/qwen3.8-27b";
  const deadline = AbortSignal.timeout(AI_SETTINGS.hostedTimeoutMs);
  let response: Response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
      body: JSON.stringify({
        model,
        temperature: 0,
        max_completion_tokens: 2048,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: GROQ_PROMPT },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: `data:${photo.mediaType};base64,${photo.data}` } },
              { type: "text", text: "Read this garment." },
            ],
          },
        ],
      }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AiError(deadline.aborted ? "busy" : "not_configured", 503);
  }

  if (response.status === 401 || response.status === 403 || response.status === 404) throw new AiError("not_configured", 503);
  if (response.status === 429 || response.status >= 500) throw new AiError("busy", 503);
  if (!response.ok) throw new AiError("bad_image", 400);

  const result = (await response.json().catch(() => null)) as GroqResponse | null;
  const text = result?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  if (!text) throw new AiError("unreadable", 502);
  try {
    return JSON.parse(text);
  } catch {
    throw new AiError("unreadable", 502);
  }
}
