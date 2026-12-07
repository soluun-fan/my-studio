import { AiError } from "@/lib/ai/AiError";
import { aiErrorResponse } from "@/lib/ai/aiErrorResponse";
import { analyseTeePhoto } from "@/lib/ai/analyseTeePhoto";
import { readImageField } from "@/lib/ai/readImageField";
import { getLocale } from "@/lib/i18n/getLocale";

export const maxDuration = 60;

/** POST multipart: `photo` (file) or `photoUrl` → `{ reading }` for the tee studio. */
export async function POST(request: Request) {
  try {
    const form = await request.formData().catch(() => {
      throw new AiError("bad_request", 400);
    });
    const photo = await readImageField(form, "photo", "photoUrl");
    if (!photo) throw new AiError("bad_request", 400);
    const reading = await analyseTeePhoto(photo, await getLocale(), request.signal);
    return Response.json({ reading });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
