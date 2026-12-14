import { AiError } from "@/lib/ai/AiError";
import { aiErrorResponse } from "@/lib/ai/aiErrorResponse";
import { checkTryOn } from "@/lib/ai/checkTryOn";
import { readImageField } from "@/lib/ai/readImageField";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";

export const maxDuration = 120;
export const runtime = "nodejs";

/**
 * POST multipart: `photo` (the customer's garment photo), `worn` (a picture of the studio's 3D model wearing the garment sewn from
 * the first reading) and `reading` (that first reading, JSON) → `{ reading }`, corrected after the try-on (its `details`: what the photo
 * shows that Uran cannot draft yet). The studio drafts the
 * pattern from this answer only. Neither picture is stored.
 */
export async function POST(request: Request) {
  try {
    const form = await request.formData().catch(() => {
      throw new AiError("bad_request", 400);
    });
    const [photo, worn] = await Promise.all([readImageField(form, "photo"), readImageField(form, "worn")]);
    const text = form.get("reading");
    if (!photo || !worn || typeof text !== "string") throw new AiError("bad_request", 400);
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new AiError("bad_request", 400);
    }
    const firstReading = teePhotoReadingSchema.safeParse(json);
    if (!firstReading.success) throw new AiError("bad_request", 400);
    const reading = await checkTryOn(photo, worn, firstReading.data, request.signal);
    return Response.json({ reading });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
