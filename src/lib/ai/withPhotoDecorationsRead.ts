import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { AI_SETTINGS } from "./aiSettings";

type Decorations = NonNullable<TeePhotoReading["decorations"]>;

/** Settles with no decorations after `ms`. */
const lateBy = (ms: number) => new Promise<Decorations>((resolve) => setTimeout(() => resolve([]), ms));

/**
 * The reading with the decorations asked beside it (D-86): waited for `decorationsGraceMs` at most once the reading is in, then
 * `stop` cancels their request. The studio places those of the first reading; none found leaves the list out, as before.
 */
export async function withPhotoDecorationsRead(reading: TeePhotoReading, decorations: Promise<Decorations>, stop: () => void): Promise<TeePhotoReading> {
  const found = await Promise.race([decorations, lateBy(AI_SETTINGS.decorationsGraceMs)]);
  stop();
  return found.length ? { ...reading, decorations: found } : reading;
}
