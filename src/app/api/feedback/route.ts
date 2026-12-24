import { getDb } from "@/lib/db/getDb";
import { feedbackSchema } from "@/lib/feedback/feedbackSchema";
import { saveFeedback } from "@/lib/feedback/saveFeedback";
import { BODY_LIMITS } from "@/lib/http/bodyLimits";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { feedbackLimiter } from "@/lib/limits/feedbackLimiter";
import { requesterOf } from "@/lib/limits/requesterOf";
import { tooManyRequests } from "@/lib/limits/tooManyRequests";

export const runtime = "nodejs";

/** POST the home page's feedback form → `{ ok: true }` only once the message is stored; 503 while there is no database. */
export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return Response.json({ error: "Not allowed." }, { status: 403 });
  const parsed = feedbackSchema.safeParse(await readJsonBody(request, BODY_LIMITS.feedback));
  if (!parsed.success) return Response.json({ error: "Unreadable message." }, { status: 400 });
  const requester = await requesterOf(request);
  const ticket = feedbackLimiter.take(requester.key, Date.now(), requester.scale);
  if (!ticket.ok) return tooManyRequests(ticket.retryAfterSeconds, "Too many messages.");
  try {
    const database = await getDb();
    if (!database) return Response.json({ error: "Not available." }, { status: 503 });
    await saveFeedback(database, parsed.data);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Feedback not saved", error instanceof Error ? error.message : "");
    return Response.json({ error: "Not saved." }, { status: 500 });
  } finally {
    ticket.release();
  }
}
