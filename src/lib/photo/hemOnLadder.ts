import type { HemPosition, Ladder } from "@/types/photo";
import { LADDER_RUNGS } from "./ladderRungs";

/**
 * Where a hem (pixels down the photo) lies on the body: the rung above it and the share of the way to the next one. Below the
 * ankles is floor length. Null above the shoulders or below the last rung the photo shows (nothing is extrapolated).
 */
export function hemOnLadder(ladder: Ladder, hemY: number): HemPosition | null {
  const rungs = LADDER_RUNGS.filter((rung) => ladder[rung] !== undefined);
  if (!rungs.length || hemY < ladder[rungs[0]]!) return null;
  for (let k = 0; k + 1 < rungs.length; k++) {
    const top = ladder[rungs[k]]!, bottom = ladder[rungs[k + 1]]!;
    if (hemY <= bottom) return { rung: rungs[k], share: (hemY - top) / (bottom - top) };
  }
  return rungs[rungs.length - 1] === "ankle" ? { rung: "ankle", share: 1, isFloor: true } : null;
}
