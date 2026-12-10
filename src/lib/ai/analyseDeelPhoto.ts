import "server-only";
import type { DeelPhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";
import { readDeelWithClaude } from "./readDeelWithClaude";
import { deelPhotoReadingSchema } from "./schema/deelPhotoReadingSchema";

const DEEL_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const SUMMARY_LIMIT = 400;

/**
 * Reads a deel photo's design with Claude. Needs `ANTHROPIC_API_KEY` on the server; without it the caller gets
 * `not_configured` and the page lets the user pick the features by hand. The reply is checked with zod before use.
 */
export async function analyseDeelPhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<DeelPhotoReading> {
  if (!DEEL_PHOTO_TYPES.includes(photo.mediaType)) throw new AiError("bad_image", 400);
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) throw new AiError("not_configured", 503);

  const reading = deelPhotoReadingSchema.safeParse(await readDeelWithClaude(photo, apiKey, signal));
  if (!reading.success) throw new AiError("unreadable", 502);
  return { ...reading.data, summaryMn: reading.data.summaryMn.slice(0, SUMMARY_LIMIT) };
}
