import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import type { VisionTask } from "@/types/ai";
import type { EncodedPhoto } from "./readImageField";

type ClaudeResponse = { content?: { type: string; input?: unknown }[] };

/**
 * Asks a hosted Claude vision model about one or more images (in order); used when `ANTHROPIC_API_KEY` is set. It is far more
 * accurate than the small local model. The answer is forced through a tool whose input is the task's schema.
 */
export async function readWithClaude(images: EncodedPhoto[], apiKey: string, task: VisionTask, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      signal,
      body: JSON.stringify({
        model: process.env.ANTHROPIC_VISION_MODEL?.trim() || "claude-haiku-5-5",
        max_tokens: 1024,
        system: task.prompt,
        tools: [{ name: "report_garment", description: "Report the garment read from the images.", input_schema: z.toJSONSchema(task.schema) }],
        tool_choice: { type: "tool", name: "report_garment" },
        messages: [
          {
            role: "user",
            content: [
              ...images.map((image) => ({ type: "image", source: { type: "base64", media_type: image.mediaType, data: image.data } })),
              { type: "text", text: task.ask },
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
