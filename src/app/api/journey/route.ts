import { userAgent } from "next/server";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { BODY_LIMITS } from "@/lib/http/bodyLimits";
import { currentPerson } from "@/lib/journey/currentPerson";
import { journeyRequestSchema } from "@/lib/journey/journeyRequestSchema";
import { recordJourneyEvent } from "@/lib/journey/recordJourneyEvent";
import { journeyLimiter } from "@/lib/limits/journeyLimiter";
import { requesterOf } from "@/lib/limits/requesterOf";
import { needsOnboarding } from "@/lib/onboarding/needsOnboarding";

export const runtime = "nodejs";

/** POST one step of a visit → `{ askOnboarding }`: whether this member has yet to be asked the two first questions. */
export async function POST(request: Request) {
  // Only our own pages report steps; search engines' robots are not visitors.
  const site = request.headers.get("sec-fetch-site");
  if ((site && site !== "same-origin") || userAgent(request).isBot) return Response.json({ askOnboarding: false });
  const parsed = journeyRequestSchema.safeParse(await readJsonBody(request, BODY_LIMITS.journey));
  if (!parsed.success) return Response.json({ error: "Unknown step." }, { status: 400 });
  const requester = await requesterOf(request);
  const ticket = journeyLimiter.take(requester.key, Date.now(), requester.scale);
  if (!ticket.ok) return Response.json({ error: "Too many steps." }, { status: 429, headers: { "Retry-After": String(ticket.retryAfterSeconds) } });
  try {
    const person = await currentPerson();
    await recordJourneyEvent(person, parsed.data);
    if (parsed.data.name !== "visit" || !person.memberKey) return Response.json({ askOnboarding: false });
    await recordJourneyEvent(person, { name: "signed_in" });
    return Response.json({ askOnboarding: await needsOnboarding(person.memberKey) });
  } finally {
    ticket.release();
  }
}
