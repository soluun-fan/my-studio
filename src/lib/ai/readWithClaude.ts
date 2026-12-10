import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

type ClaudeResponse = { content?: { type: string; input?: unknown }[] };

/** Reads the garment with a hosted Claude vision model; used when `ANTHROPIC_API_KEY` is set. It is far more accurate than the small local model. */
export async function readWithClaude(photo: EncodedPhoto, apiKey: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      signal,
      body: JSON.stringify({
        model: process.env.ANTHROPIC_VISION_MODEL?.trim() || "claude-haiku-5-5",
        max_tokens: 1024,
        system: TEE_PHOTO_PROMPT,
        tools: [{ name: "report_garment", description: "Report the garment read from the photo.", input_schema: z.toJSONSchema(teePhotoReadingSchema) }],
        tool_choice: { type: "tool", name: "report_garment" },
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: photo.mediaType, data: photo.data } },
              { type: "text", text: "Read this garment." },
            ],
          },
        ],
      }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AiError("not_configured", 503);
  }

  if (response.status === 401 || response.status === 403) throw new AiError("not_configured", 503);
  if (response.status === 429 || response.status >= 500) throw new AiError("busy", 503);
  if (!response.ok) throw new AiError("bad_image", 400);

  const result = (await response.json().catch(() => null)) as ClaudeResponse | null;
  const call = result?.content?.find((block) => block.type === "tool_use");
  if (!call) throw new AiError("unreadable", 502);
  return call.input;
}
