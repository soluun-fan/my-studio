import type { FUNNEL_STEPS } from "@/lib/analytics/funnelSteps";
import type { STOP_STAGES } from "@/lib/analytics/stopStages";
import type { MemberRole, MemberSource } from "@/types/onboarding";

export type FunnelStep = (typeof FUNNEL_STEPS)[number];
export type StopStage = (typeof STOP_STAGES)[number];

/** People (not events) in the chosen dates. */
export type JourneyTotals = {
  visitors: number; uploaded: number; started: number; imaged: number; patterned: number;
  /** Chose a photo, never got its pattern, and have been quiet for half an hour. */ abandoned: number;
};

/** Somebody who left before a pattern, under a short code instead of a name. */
export type StoppedPerson = {
  code: string; isMember: boolean; stage: StopStage; hasUploaded: boolean; hasStarted: boolean;
  /** The latest failure's code, when that is where they stopped. */ failure: string | null;
  firstAt: Date; lastAt: Date;
};

export type JourneyReport = {
  totals: JourneyTotals;
  /** People who passed this step and every one before it. */ funnel: { step: FunnelStep; people: number }[];
  stops: { stage: StopStage; people: number }[];
  recent: StoppedPerson[];
};

export type AudienceReport = {
  answered: number;
  roles: { choice: MemberRole; people: number }[];
  sources: { choice: MemberSource; people: number }[];
  /** What people wrote under "Other", newest first, without who wrote it. */ words: { question: "role" | "source"; text: string }[];
};
