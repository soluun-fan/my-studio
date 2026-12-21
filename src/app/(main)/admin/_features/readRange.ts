import { JOURNEY_RANGES } from "@/lib/journey/journeyRanges";
import type { JourneyRange } from "@/types/journey";
import { DEFAULT_RANGE } from "./defaultRange";

/** The date filter in `?range=`; the default when it is missing or unknown. */
export function readRange(value: string | string[] | undefined): JourneyRange {
  return JOURNEY_RANGES.find((range) => range === value) ?? DEFAULT_RANGE;
}
