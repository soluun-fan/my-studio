import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";
import { readWithClaude } from "./readWithClaude";
import { readWithGemini } from "./readWithGemini";
import { readWithOllama } from "./readWithOllama";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

/** Reads garment style from a photo: Claude (`ANTHROPIC_API_KEY`), else Gemini (`GEMINI_API_KEY`), else the local Ollama model. */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<TeePhotoReading> {
  const claudeKey = process.env.ANTHROPIC_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const output = claudeKey
    ? await readWithClaude(photo, claudeKey, signal)
    : geminiKey
      ? await readWithGemini(photo, geminiKey, { prompt: TEE_PHOTO_PROMPT, schema: teePhotoReadingSchema, ask: "Read this garment." }, signal)
      : await readWithOllama(photo, signal);

  const reading = teePhotoReadingSchema.safeParse(output);
  if (!reading.success) throw new AiError("unreadable", 502);
  return reading.data;
}
