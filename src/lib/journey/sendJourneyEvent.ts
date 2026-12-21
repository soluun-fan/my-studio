import type { z } from "zod";
import type { journeyRequestSchema } from "./journeyRequestSchema";

type Reported = z.infer<typeof journeyRequestSchema>;

/** Photo steps this page already reported, so a re-render sends nothing (the server also refuses repeats). */
const sent = new Set<string>();

/** Reports one step to our own server, in the background. Resolves to whether to ask the two first questions; never throws. */
export async function sendJourneyEvent(event: Reported): Promise<boolean> {
  const key = "runId" in event ? `${event.name}:${event.runId}` : null;
  if (key && sent.has(key)) return false;
  if (key) sent.add(key);
  try {
    // `keepalive`: the step still arrives when the page is being left.
    const response = await fetch("/api/journey", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(event), keepalive: true,
    });
    if (!response.ok) throw new Error("Not recorded");
    const answer: { askOnboarding?: boolean } = await response.json();
    return answer.askOnboarding === true;
  } catch {
    if (key) sent.delete(key);
    return false;
  }
}
