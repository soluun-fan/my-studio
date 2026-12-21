import type { FoldTaper } from "@/types/garment";

/**
 * A fold's rest angle at `share` (0 at the line's start, 1 at its end) of the way along it. Uniform (no taper): the angle all
 * along. Variable (CLO 2026.1): the full angle at the end `taper` names, easing evenly to flat (0) at the other end.
 */
export function taperedFoldAngle(angle: number, share: number, taper?: FoldTaper): number {
  if (!taper) return angle;
  const along = Math.min(1, Math.max(0, share));
  return angle * (taper === "start" ? 1 - along : along);
}
