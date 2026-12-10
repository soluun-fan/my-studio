import { AiError } from "@/lib/ai/AiError";
import { aiErrorResponse } from "@/lib/ai/aiErrorResponse";
import { analyseDeelPhoto } from "@/lib/ai/analyseDeelPhoto";
import { readImageField } from "@/lib/ai/readImageField";

export const maxDuration = 120;
export const runtime = "nodejs";

/** POST multipart: `photo` (JPEG, PNG or WEBP) → `{ reading }`, the deel's design features. Key stays on the server. */
export async function POST(request: Request) {
  try {
    const form = await request.formData().catch(() => {
      throw new AiError("bad_request", 400);
    });
    const photo = await readImageField(form, "photo");
    if (!photo) throw new AiError("bad_request", 400);
    const reading = await analyseDeelPhoto(photo, request.signal);
    return Response.json({ reading });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
