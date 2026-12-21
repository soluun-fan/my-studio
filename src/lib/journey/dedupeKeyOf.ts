import type { JourneyEvent, JourneyPerson } from "@/types/journey";
import { dayStart } from "./dayStart";

/** What makes an event the same event: visits and sign-ins once a day per person, everything else once per photo run. */
export function dedupeKeyOf(event: JourneyEvent, person: JourneyPerson, at: number): string {
  if (event.name === "visit") return `visit:${person.visitorId}:${dayStart(at)}`;
  if (event.name === "signed_in") return `signed_in:${person.memberKey}:${dayStart(at)}`;
  return `${event.name}:${event.runId}`;
}
