import type { HemPosition, Ladder, LadderRung } from "@/types/photo";
import { LADDER_RUNGS } from "./ladderRungs";

/**
 * Each span's length as a share of the span above it, on the studio's figures (fitFigure, both genders, 2026-12-11):
 * hip→knee is 0.86 (woman) to 0.89 (man) of shoulder→hip, knee→ankle 0.97 (woman) to 1.07 (man) of hip→knee.
 */
const SPAN_AFTER: Partial<Record<LadderRung, number>> = { hipJoint: 0.875, knee: 1.02 };

/**
 * Where a hem (pixels down the photo) lies on the body: the rung above it and the share of the way to the next one. Below the
 * ankles is floor length. Below the last rung the photo shows, the next span is taken from the one above it in the figure's
 * proportions, for at most that one span: a joint the frame cuts off is not taken from the pose model, whose guess for it
 * was 9 % of the photo out (2026-12-11). Null above the shoulders or further down.
 */
export function hemOnLadder(ladder: Ladder, hemY: number): HemPosition | null {
  const rungs = LADDER_RUNGS.filter((rung) => ladder[rung] !== undefined);
  if (!rungs.length || hemY < ladder[rungs[0]]!) return null;
  for (let k = 0; k + 1 < rungs.length; k++) {
    const top = ladder[rungs[k]]!, bottom = ladder[rungs[k + 1]]!;
    if (hemY <= bottom) return { rung: rungs[k], share: (hemY - top) / (bottom - top) };
  }
  const last = rungs[rungs.length - 1];
  if (last === "ankle") return { rung: "ankle", share: 1, isFloor: true };
  const ratio = SPAN_AFTER[last];
  if (rungs.length < 2 || !ratio) return null;
  const share = (hemY - ladder[last]!) / ((ladder[last]! - ladder[rungs[rungs.length - 2]]!) * ratio);
  return share <= 1 ? { rung: last, share } : null;
}
