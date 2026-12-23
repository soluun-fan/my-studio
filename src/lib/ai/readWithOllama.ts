import "server-only";
import { z } from "zod";
import { AiError } from "./AiError";
import { AI_SETTINGS } from "./aiSettings";
import type { ReaderAsk } from "@/types/ai";

type OllamaChatResponse = { message?: { content?: string }; error?: string };

/** Asks the local Ollama vision model about a garment photo or a part described in words, and returns its raw JSON answer. */
export async function readWithOllama({ system, text, schema, photo }: ReaderAsk, signal?: AbortSignal): Promise<unknown> {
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
        format: z.toJSONSchema(schema),
        // Ollama's default 4096-token context no longer holds the prompt, schema and photo: the answer was cut off (or refused).
        options: { temperature: 0, num_ctx: 8192, num_predict: 2048, repeat_penalty: 1.3 },
        messages: [
          { role: "system", content: system },
          // Indented JSON is about twice the tokens, and a small local model writes each one slowly (2026-12-22: 609 tokens instead of 1100+).
          { role: "user", content: `${text} Answer in compact JSON on one line, with no spaces or line breaks.`, ...(photo && { images: [photo.data] }) },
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
