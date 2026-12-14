import "server-only";
import type { DeelPhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";
import { DEEL_PHOTO_PROMPT } from "./deelPhotoPrompt";
import { readDeelWithClaude } from "./readDeelWithClaude";
import { readWithGemini } from "./readWithGemini";
import { deelPhotoReadingSchema } from "./schema/deelPhotoReadingSchema";

const DEEL_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const SUMMARY_LIMIT = 400;

/**
 * Reads a deel photo's design with Claude (`ANTHROPIC_API_KEY`) or, without it, Gemini (`GEMINI_API_KEY`). With neither
 * the caller gets `not_configured` and the page lets the user pick the features by hand. The reply is checked with zod before use.
 */
export async function analyseDeelPhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<DeelPhotoReading> {
  if (!DEEL_PHOTO_TYPES.includes(photo.mediaType)) throw new AiError("bad_image", 400);
  const claudeKey = process.env.ANTHROPIC_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!claudeKey && !geminiKey) throw new AiError("not_configured", 503);

  const output = claudeKey
    ? await readDeelWithClaude(photo, claudeKey, signal)
    : await readWithGemini([photo], geminiKey ?? "", { prompt: DEEL_PHOTO_PROMPT, schema: deelPhotoReadingSchema, ask: "Describe this garment's design." }, signal);
  const reading = deelPhotoReadingSchema.safeParse(output);
  if (!reading.success) throw new AiError("unreadable", 502);
  return { ...reading.data, summaryMn: reading.data.summaryMn.slice(0, SUMMARY_LIMIT) };
}
