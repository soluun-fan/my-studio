import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { withReadableDecorations } from "./withReadableDecorations";
import { withReadableParts } from "./withReadableParts";

/** The joined core chunks as a whole reading (D-88): the fields not asked there take their defaults; one that will not read is unreadable. */
export function readingOf(answer: unknown): TeePhotoReading {
  const reading = teePhotoReadingSchema.safeParse(withReadableDecorations(withReadableParts(answer)));
  if (!reading.success) throw new AiError("unreadable", 502);
  return reading.data;
}
