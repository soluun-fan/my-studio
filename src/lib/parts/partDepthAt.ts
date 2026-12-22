import type { PartCut } from "@/types/addedPart";

/** A sailor collar's depth at centre front, as a share of its depth at the back, and never less than this (cm). Our own. TODO(pattern-maker) */
const TIP = 0.2, TIP_CM = 2;

/**
 * How deep (cm) an edge part is at `share` of the way round its ring: its `depth` all round, but a sailor collar's ring starts at
 * centre front (share 0 and 1, its tip) and reaches its full depth at the shoulders (`SailorCut.front`), as deep all across the back.
 */
export function partDepthAt({ depth, sailor }: Pick<PartCut, "depth" | "sailor">, share: number): number {
  if (!sailor) return depth;
  const fromFront = 2 * Math.min(share, 1 - share), tip = Math.min(depth, Math.max(TIP_CM, TIP * depth));
  return fromFront >= sailor.front ? depth : tip + ((depth - tip) * fromFront) / sailor.front;
}
