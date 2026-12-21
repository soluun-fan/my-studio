import { JOURNEY } from "./journeySettings";

const DAY_MS = 24 * 60 * 60_000;

/** Midnight in Ulaanbaatar (ms since 1970) of the day `at` falls in, or of `daysBack` days before it. */
export function dayStart(at: number, daysBack = 0): number {
  return (Math.floor((at + JOURNEY.utcOffsetMs) / DAY_MS) - daysBack) * DAY_MS - JOURNEY.utcOffsetMs;
}
