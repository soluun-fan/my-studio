import { JOURNEY_RANGES } from "@/lib/journey/journeyRanges";
import type { JourneyRange } from "@/types/journey";

/** The date filter in `?range=`; the last 7 days when it is missing or unknown. */
export function readRange(value: string | string[] | undefined): JourneyRange {
  return JOURNEY_RANGES.find((range) => range === value) ?? "7d";
}
