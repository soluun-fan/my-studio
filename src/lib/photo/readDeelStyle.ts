import { deelPhotoReadingSchema } from "@/lib/ai/schema/deelPhotoReadingSchema";
import { deelStyleOf } from "@/lib/deel/deelStyleOf";
import type { DeelStyle } from "@/types/deelPattern";
import { photoFabricColours } from "./photoFabricColours";
import { postAiRequest } from "./postAiRequest";

/**
 * The deel's design in a photo (`/api/analyse-deel-photo`: collar, cuff, silhouette, waist, length, trim) with its trim colour
 * measured from the photo's pixels. Null when the reader is not set up, fails or sees no deel: the studio then opens the plain block.
 */
export async function readDeelStyle(picture: Blob, signal: AbortSignal): Promise<DeelStyle | null> {
  const form = new FormData();
  form.append("photo", picture, "deel.jpg");
  const result = await postAiRequest<{ reading: unknown }>("/api/analyse-deel-photo", form, signal);
  if (!result.ok) return null;
  const reading = deelPhotoReadingSchema.safeParse(result.data.reading);
  if (!reading.success) return null;
  const url = URL.createObjectURL(picture);
  try {
    return deelStyleOf(reading.data, await photoFabricColours(url));
  } finally {
    URL.revokeObjectURL(url);
  }
}
