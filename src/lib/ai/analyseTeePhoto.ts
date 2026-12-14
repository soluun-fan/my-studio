import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";
import { readWithClaude } from "./readWithClaude";
import { readWithOllama } from "./readWithOllama";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";

/** Reads garment style from a photo: with Claude when `ANTHROPIC_API_KEY` is set, otherwise with the local Ollama model. */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<TeePhotoReading> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const output = apiKey ? await readWithClaude(photo, apiKey, signal) : await readWithOllama(photo, signal);

  const reading = teePhotoReadingSchema.safeParse(output);
  if (!reading.success) throw new AiError("unreadable", 502);
  return reading.data;
}
