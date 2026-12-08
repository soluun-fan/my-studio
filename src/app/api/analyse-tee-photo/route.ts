import { AiError } from "@/lib/ai/AiError";
import { aiErrorResponse } from "@/lib/ai/aiErrorResponse";
import { analyseTeePhoto } from "@/lib/ai/analyseTeePhoto";
import { readImageField } from "@/lib/ai/readImageField";

export const maxDuration = 120;
export const runtime = "nodejs";

/** POST multipart: `photo` (file) → `{ reading }` for the tee studio. */
export async function POST(request: Request) {
  try {
    const form = await request.formData().catch(() => {
      throw new AiError("bad_request", 400);
    });
    const photo = await readImageField(form, "photo");
    if (!photo) throw new AiError("bad_request", 400);
    const reading = await analyseTeePhoto(photo, request.signal);
    return Response.json({ reading });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
