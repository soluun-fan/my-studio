import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import { DEEL_PHOTO_PROMPT } from "./deelPhotoPrompt";
import type { EncodedPhoto } from "./readImageField";
import { deelPhotoReadingSchema } from "./schema/deelPhotoReadingSchema";

type ClaudeReply = { stop_reason?: string; content?: { type: string; text?: string }[] };

/** Default model; override with ANTHROPIC_DEEL_MODEL. */
const DEFAULT_MODEL = "claude-opus-5-5";

/** Models that take the server-side refusal fallback; others (e.g. Haiku) are sent without it. */
const FALLBACK_MODELS = /^claude-(opus-5|sonnet-5-5|fable-5)/;

/** JSON Schema for structured output: zod's, without the `$schema` marker. */
const outputSchema = Object.fromEntries(Object.entries(z.toJSONSchema(deelPhotoReadingSchema)).filter(([key]) => key !== "$schema"));

/**
 * Asks Claude (server side only, key from the caller) to describe a deel photo as JSON matching
 * `deelPhotoReadingSchema` (structured outputs). Server-side refusal fallback is on. Provider errors become short
 * `AiError` codes; nothing from the provider reaches the browser.
 */
export async function readDeelWithClaude(photo: EncodedPhoto, apiKey: string, signal?: AbortSignal): Promise<unknown> {
  const model = process.env.ANTHROPIC_DEEL_MODEL?.trim() || DEFAULT_MODEL;
  const fallback = FALLBACK_MODELS.test(model);
  let response: Response;
  try {
    response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        ...(fallback ? { "anthropic-beta": "server-side-fallback-2026-07-01" } : {}),
      },
      signal,
      body: JSON.stringify({
        model,
        max_tokens: 16000,
        ...(fallback ? { fallbacks: "default" } : {}),
        output_config: { effort: "low", format: { type: "json_schema", schema: outputSchema } },
        system: DEEL_PHOTO_PROMPT,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: photo.mediaType, data: photo.data } },
              { type: "text", text: "Describe this garment's design." },
            ],
          },
        ],
      }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AiError("busy", 503);
  }

  if (response.status === 401 || response.status === 403) throw new AiError("not_configured", 503);
  if (response.status === 429 || response.status >= 500) throw new AiError("busy", 503);
  if (!response.ok) throw new AiError("bad_image", 400);

  const reply = (await response.json().catch(() => null)) as ClaudeReply | null;
  if (reply?.stop_reason === "refusal") throw new AiError("refused", 422);
  const text = reply?.content?.find((block) => block.type === "text")?.text;
  if (!text) throw new AiError("unreadable", 502);
  try {
    return JSON.parse(text);
  } catch {
    throw new AiError("unreadable", 502);
  }
}
