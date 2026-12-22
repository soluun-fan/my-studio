import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { AiError } from "./AiError";
import { AI_SETTINGS } from "./aiSettings";
import type { ReaderAsk } from "@/types/ai";

type ImageType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

/** The SDK's failures as the codes the browser shows; a reader that fails this way hands the photo to the next one. */
function aiErrorOf(error: unknown): AiError {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return new AiError("not_configured", 503);
  if (error instanceof Anthropic.PaymentRequiredError) return new AiError("not_configured", 503);
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) return new AiError("busy", 503);
  if (error instanceof Anthropic.APIConnectionError) return new AiError("busy", 503);
  if (error instanceof Anthropic.BadRequestError || error instanceof Anthropic.UnprocessableEntityError) return new AiError("bad_image", 400);
  return new AiError("failed", 502);
}

/**
 * Asks a hosted Claude vision model (`ANTHROPIC_API_KEY`; model `ANTHROPIC_VISION_MODEL`, default Claude Haiku 5.5) about a garment
 * photo or a part described in words. The answer is constrained to the ask's schema (structured output), at low effort: it is a
 * classification, and a visitor waits for it. Slower than `hostedTimeoutMs` counts as busy, so the next reader is asked.
 */
export async function readWithClaude({ system, text: asked, schema, photo }: ReaderAsk, apiKey: string, signal?: AbortSignal): Promise<unknown> {
  const client = new Anthropic({ apiKey, timeout: AI_SETTINGS.hostedTimeoutMs, maxRetries: 1 });
  try {
    const response = await client.messages.create(
      {
        model: process.env.ANTHROPIC_VISION_MODEL?.trim() || "claude-haiku-5-5",
        max_tokens: 4096,
        system,
        output_config: { effort: "low", format: zodOutputFormat(schema) },
        messages: [
          {
            role: "user",
            content: [
              ...(photo ? [{ type: "image" as const, source: { type: "base64" as const, media_type: photo.mediaType as ImageType, data: photo.data } }] : []),
              { type: "text", text: asked },
            ],
          },
        ],
      },
      { signal },
    );
    if (response.stop_reason === "refusal") throw new AiError("refused", 502);
    const text = response.content.find((block) => block.type === "text")?.text;
    if (!text) throw new AiError("unreadable", 502);
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof AiError) throw error;
    if (error instanceof SyntaxError) throw new AiError("unreadable", 502);
    throw aiErrorOf(error);
  }
}
