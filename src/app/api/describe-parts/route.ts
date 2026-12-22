import { z } from "zod";
import { aiErrorResponse } from "@/lib/ai/aiErrorResponse";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { describeParts } from "@/lib/ai/describeParts";
import { memberOrRefusal } from "@/lib/auth/memberOrRefusal";
import { describeLimiter } from "@/lib/limits/describeLimiter";
import { photoDailyLimiter } from "@/lib/limits/photoDailyLimiter";
import { requesterOf } from "@/lib/limits/requesterOf";

export const maxDuration = 120;
export const runtime = "nodejs";

const Body = z.object({ text: z.string().trim().min(1).max(AI_SETTINGS.describeMaxChars) });

/**
 * POST JSON `{ text }` → `{ parts }`: the parts someone described for the Parts tray (D-67), in the photo reader's words only; the
 * studio turns them into cm. Members only; a reader that cannot be reached is a code (`busy`, `not_configured` …), never its message.
 */
export async function POST(request: Request) {
  const member = await memberOrRefusal();
  if (!member.ok) return member.response;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const requester = await requesterOf(request);
  const visitor = describeLimiter.take(requester.key, Date.now(), requester.scale);
  if (!visitor.ok) return Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(visitor.retryAfterSeconds) } });
  // Every hosted read counts towards the day's ceiling, photos and words alike.
  const day = photoDailyLimiter.take("all");
  if (!day.ok) {
    visitor.release();
    return Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(day.retryAfterSeconds) } });
  }
  try {
    return Response.json({ parts: await describeParts(parsed.data.text, request.signal) });
  } catch (error) {
    return aiErrorResponse(error);
  } finally {
    visitor.release();
    day.release();
  }
}
