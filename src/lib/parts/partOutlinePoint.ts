import type { PartCut } from "@/types/addedPart";
import type { Point } from "@/types/pattern";

/**
 * A place on one panel of an edge part (cm, y down): `along` 0 … 1 of the way along it, `down` 0 at the sewn edge … 1 at the free
 * one. A flounce's panel opens evenly either side of straight down, the middle of its sewn edge at (0, 0); a strip starts there.
 */
export function partOutlinePoint({ sewn, depth, radius }: Pick<PartCut, "sewn" | "depth" | "radius">, along: number, down: number): Point {
  if (radius === null) return { x: along * sewn, y: down * depth };
  const angle = ((along - 0.5) * sewn) / radius, out = radius + down * depth;
  return { x: out * Math.sin(angle), y: out * Math.cos(angle) - radius };
}
