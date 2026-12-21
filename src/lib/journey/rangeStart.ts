import type { JourneyRange } from "@/types/journey";
import { dayStart } from "./dayStart";

/** When a date filter begins; null for all time. */
export function rangeStart(range: JourneyRange, now: number): Date | null {
  if (range === "all") return null;
  return new Date(dayStart(now, range === "today" ? 0 : range === "7d" ? 6 : 29));
}
