import { recordActivity } from "@/lib/activity/recordActivity";
import { memberOrRefusal } from "@/lib/auth/memberOrRefusal";
import { AiError } from "@/lib/ai/AiError";
import { aiErrorResponse } from "@/lib/ai/aiErrorResponse";
import { analyseTeePhoto } from "@/lib/ai/analyseTeePhoto";
import { readImageField } from "@/lib/ai/readImageField";
import { photoRunRecorder } from "@/lib/journey/photoRunRecorder";
import { photoDailyLimiter } from "@/lib/limits/photoDailyLimiter";
import { photoLimiter } from "@/lib/limits/photoLimiter";
import { requesterOf } from "@/lib/limits/requesterOf";

export const maxDuration = 120;
export const runtime = "nodejs";

/** POST multipart: `photo` (file) → `{ reading }` for the tee studio. Members only; each photo received is one garment upload. `?run=` names the photo run the analytics follows. */
export async function POST(request: Request) {
  const record = await photoRunRecorder(request);
  const member = await memberOrRefusal();
  if (!member.ok) {
    record("generation_failed", "sign_in");
    return member.response;
  }
  // Over a limit the browser shows its "busy, try again in a minute" message (the `busy` code, translated there).
  const requester = await requesterOf(request);
  const visitor = photoLimiter.take(requester.key, Date.now(), requester.scale);
  if (!visitor.ok) {
    record("generation_failed", "busy");
    return Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(visitor.retryAfterSeconds) } });
  }
  const day = photoDailyLimiter.take("all");
  if (!day.ok) {
    visitor.release();
    record("generation_failed", "busy");
    return Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(day.retryAfterSeconds) } });
  }
  try {
    const form = await request.formData().catch(() => {
      throw new AiError("bad_request", 400);
    });
    const photo = await readImageField(form, "photo");
    if (!photo) throw new AiError("bad_request", 400);
    if (member.userId) await recordActivity(member.userId, "photo_upload", member.sessionId);
    record("generation_started");
    const reading = await analyseTeePhoto(photo, request.signal);
    record("photo_read");
    return Response.json({ reading });
  } catch (error) {
    // Someone who left while it was reading did not see it fail: that run stays "started".
    if (!request.signal.aborted) record("generation_failed", error instanceof AiError ? error.code : "failed");
    return aiErrorResponse(error);
  } finally {
    visitor.release();
    day.release();
  }
}
