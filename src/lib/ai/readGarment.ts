import "server-only";
import type { VisionTask } from "@/types/ai";
import type { EncodedPhoto } from "./readImageField";
import { readWithClaude } from "./readWithClaude";
import { readWithGemini } from "./readWithGemini";
import { readWithOllama } from "./readWithOllama";

/** Asks the vision model about the images (in order): Claude (`ANTHROPIC_API_KEY`), else Gemini (`GEMINI_API_KEY`), else the local Ollama model. Returns its raw JSON answer. */
export async function readGarment(images: EncodedPhoto[], task: VisionTask, signal?: AbortSignal): Promise<unknown> {
  const claudeKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (claudeKey) return readWithClaude(images, claudeKey, task, signal);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) return readWithGemini(images, geminiKey, task, signal);
  return readWithOllama(images, task, signal);
}
