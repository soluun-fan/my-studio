import { trackGeneration } from "@/lib/activity/trackGeneration";
import { memberOrRefusal } from "@/lib/auth/memberOrRefusal";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { BODY_LIMITS } from "@/lib/http/bodyLimits";
import { drapeLimiter } from "@/lib/limits/drapeLimiter";
import { tooManyRequests } from "@/lib/limits/tooManyRequests";
import { requesterOf } from "@/lib/limits/requesterOf";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { DrapeTooLongError } from "../_features/DrapeTooLongError";
import { drapeRequestSchema } from "../_features/drapeRequestSchema";
import { getDrapedGarment } from "../_features/getDrapedGarment";

/** Vercel: a fine drape takes tens of seconds; allow the plan's longest function time. */
export const maxDuration = 300;
export const runtime = "nodejs";

/**
 * POST /studio/drape: the tee of a spec, fabric and mannequin, draped on the server and ready to draw. Members only; each
 * request is one pattern generation of theirs (cut and sewn here), recorded with how it ended.
 */
export async function POST(request: Request) {
  const member = await memberOrRefusal();
  if (!member.ok) return member.response;
  const parsed = drapeRequestSchema.safeParse(await readJsonBody(request, BODY_LIMITS.drape));
  if (!parsed.success) return Response.json({ error: "These garment settings cannot be draped." }, { status: 400 });
  const requester = await requesterOf(request);
  const ticket = drapeLimiter.take(requester.key, Date.now(), requester.scale);
  if (!ticket.ok) return tooManyRequests(ticket.retryAfterSeconds, "Too many garments draped at once. Wait a moment and try again.");
  const drape = () => getDrapedGarment(parsed.data, request.signal);
  // A Library card's picture of a saved garment is not a new generation.
  const owner = request.headers.get("X-Uran-Drape") === "thumbnail" ? null : member.userId;
  try {
    const garment = owner ? await trackGeneration(owner, garmentKind(parsed.data.spec), request.signal, drape) : await drape();
    if (garment === null) return Response.json({ error: "Too many garments are being draped. Try again." }, { status: 503 });
    return new Response(garment, { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    // 504: the studio tells the visitor to try a coarser quality (`fetchDrapedGarment`).
    if (error instanceof DrapeTooLongError) return Response.json({ error: "This garment took too long to drape. Try a coarser quality." }, { status: 504 });
    if (!request.signal.aborted) console.error("Drape failed", error);
    return Response.json({ error: "Could not drape the garment. Try again." }, { status: 500 });
  } finally {
    ticket.release();
  }
}
