import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import { AI_SETTINGS } from "./aiSettings";
import type { VisionTask } from "@/types/ai";
import type { EncodedPhoto } from "./readImageField";

type OllamaChatResponse = { message?: { content?: string }; error?: string };

/** Asks the local Ollama vision model about one or more images, in order, and returns its raw JSON answer. */
export async function readWithOllama(images: EncodedPhoto[], task: VisionTask, signal?: AbortSignal): Promise<unknown> {
  const baseUrl = process.env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434";
  const model = process.env.OLLAMA_VISION_MODEL?.trim() || "qwen3-vl:4b-instruct";
  let endpoint: URL;

  try {
    endpoint = new URL("/api/chat", baseUrl);
    if (endpoint.protocol !== "http:" && endpoint.protocol !== "https:") throw new Error("Unsupported model URL.");
  } catch {
    throw new AiError("not_configured", 503);
  }

  const deadline = AbortSignal.timeout(AI_SETTINGS.visionTimeoutMs);
  const stop = signal ? AbortSignal.any([signal, deadline]) : deadline;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: stop,
      body: JSON.stringify({
        model,
        stream: false,
        format: z.toJSONSchema(task.schema),
        options: { temperature: 0, num_predict: 1024, repeat_penalty: 1.3 },
        messages: [
          { role: "system", content: task.prompt },
          { role: "user", content: task.ask, images: images.map((image) => image.data) },
        ],
      }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (deadline.aborted) throw new AiError("busy", 503);
    throw new AiError("not_configured", 503);
  }

  const result = (await response.json().catch(() => null)) as OllamaChatResponse | null;
  if (!response.ok) {
    if (response.status === 404 || response.status === 503) throw new AiError("not_configured", 503);
    if (response.status === 429 || response.status >= 500) throw new AiError("busy", 503);
    throw new AiError("bad_image", 400);
  }

  if (typeof result?.message?.content !== "string") throw new AiError("unreadable", 502);
  let output: unknown;
  try {
    output = JSON.parse(result.message.content);
  } catch {
    throw new AiError("unreadable", 502);
  }

  return output;
}
