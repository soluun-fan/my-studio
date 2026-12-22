import type { PartCut } from "@/types/addedPart";
import type { Point } from "@/types/pattern";
import { partDepthAt } from "./partDepthAt";

/**
 * A place on one panel of an edge part (cm, y down): `along` 0 … 1 of the way along it, `down` 0 at the sewn edge … 1 at the free
 * one. A flounce's panel opens evenly either side of straight down, the middle of its sewn edge at (0, 0); a strip starts there.
 * `share`: how far round the ring the place is, for a part not as deep all round (a sailor collar, `partDepthAt`).
 */
export function partOutlinePoint(cut: Pick<PartCut, "sewn" | "depth" | "radius" | "sailor">, along: number, down: number, share = 0): Point {
  const { sewn, radius } = cut, depth = cut.sailor ? partDepthAt(cut, share) : cut.depth;
  if (radius === null) return { x: along * sewn, y: down * depth };
  const angle = ((along - 0.5) * sewn) / radius, out = radius + down * depth;
  return { x: out * Math.sin(angle), y: out * Math.cos(angle) - radius };
}
