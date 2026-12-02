import type { Point } from "@/types/pattern";

/**
 * A curve y(x) from `from` to `to` that is horizontal at both ends (smoothstep), used for waist lines that
 * blend a drop or a rise into a square corner at CB/CF and the side seam. Works for either x direction.
 */
export function smoothstepLevel(from: Point, to: Point): (x: number) => number {
  return (x) => {
    const t = Math.min(1, Math.max(0, (x - from.x) / (to.x - from.x)));
    return from.y + (to.y - from.y) * (3 * t * t - 2 * t * t * t);
  };
}
