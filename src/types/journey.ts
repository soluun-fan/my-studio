import type { JOURNEY_EVENTS } from "@/lib/journey/journeyEvents";
import type { JOURNEY_RANGES } from "@/lib/journey/journeyRanges";

/** One thing a person really did on the site (see `JOURNEY_EVENTS`). */
export type JourneyEventName = (typeof JOURNEY_EVENTS)[number];

export type JourneyRange = (typeof JOURNEY_RANGES)[number];

/** Who did it: this browser's random id, and the member's hashed account id when signed in. No name, email or address. */
export type JourneyPerson = { visitorId: string; memberKey: string | null };

/** `runId`: one chosen photo and everything made from it. `detail`: a failure's code. */
export type JourneyEvent = { name: JourneyEventName; runId?: string; detail?: string };
