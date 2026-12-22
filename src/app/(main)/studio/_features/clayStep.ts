import type { ClayLimit, ClayRange } from "@/types/shaping";

/**
 * Where a clay control is after a drag of `travelCm` (cm on the cloth, + for more) times `perCm`: in half-centimetre steps (as a
 * tape is read) and inside its range. `limit` says why it stopped short of where the finger is: the size chart's range or the body.
 */
export function clayStep(range: ClayRange, travelCm: number, perCm: number): { value: number; limit: ClayLimit | null } {
  const wanted = range.value + travelCm * perCm;
  const stepped = range.value + Math.round((wanted - range.value) / range.step) * range.step;
  if (stepped < range.min) return { value: range.min, limit: range.floor };
  if (stepped > range.max) return { value: range.max, limit: "range" };
  return { value: Math.round(stepped * 100) / 100, limit: null };
}
