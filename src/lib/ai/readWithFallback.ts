import "server-only";
import type { AiErrorCode, PhotoReader, TeePhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { withReadableParts } from "./withReadableParts";

/** When every reader fails, the most useful reason wins: busy (try again) over a bad answer over a bad photo over none set up. */
const REPORT_ORDER: AiErrorCode[] = ["busy", "unreadable", "refused", "bad_image", "failed", "not_configured"];

/**
 * Tries each reader in turn. A reader that fails, hits its limit or gives an answer the schema rejects passes the photo to
 * the next; the first valid reading wins. Cancelling stops at once.
 */
export async function readWithFallback(readers: PhotoReader[], photo: EncodedPhoto, signal?: AbortSignal): Promise<TeePhotoReading> {
  const failures: AiErrorCode[] = [];
  for (const reader of readers) {
    if (signal?.aborted) throw signal.reason;
    try {
      const reading = teePhotoReadingSchema.safeParse(withReadableParts(await reader.read(photo, signal)));
      if (reading.success) return reading.data;
      failures.push("unreadable");
    } catch (error) {
      if (signal?.aborted) throw error;
      failures.push(error instanceof AiError ? error.code : "failed");
    }
  }
  const code = REPORT_ORDER.find((candidate) => failures.includes(candidate)) ?? "not_configured";
  throw new AiError(code, code === "bad_image" ? 400 : code === "unreadable" || code === "failed" ? 502 : 503);
}
