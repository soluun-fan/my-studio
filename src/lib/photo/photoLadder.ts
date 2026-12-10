import type { Ladder, PhotoPose, PhotoPoseName } from "@/types/photo";
import { LADDER_RUNGS } from "./ladderRungs";

/** How sure (0–1) the pose model must be that a point can be seen before a length is measured from it. */
const SEEN = 0.5;
/** How far (share of the photo's height) below the frame a covered or cut-off knee or ankle may be placed and still count. */
const PAST_FRAME = 0.05;
const SIDES = {
  shoulder: ["shoulderL", "shoulderR"], hipJoint: ["hipL", "hipR"], knee: ["kneeL", "kneeR"], ankle: ["ankleL", "ankleR"],
} as const satisfies Record<(typeof LADDER_RUNGS)[number], [PhotoPoseName, PhotoPoseName]>;

/** Rungs that must be seen; the knees and ankles may be hidden by the garment being measured, as a long dress or deel hides them. */
const MUST_SEE = new Set(["shoulder", "hipJoint"]);

/**
 * Heights (pixels down the photo) of the ladder's rungs: the mean of both sides, or the one side that can be seen. Covered knees
 * and ankles are taken where the pose model places them (checked on a deel photo, 2026-12-11), if inside the photo or just below it. The ladder
 * stops at the first rung it cannot place; null when its rungs do not run downwards (the pose is wrong).
 */
export function photoLadder(pose: PhotoPose, photoHeight: number): Ladder | null {
  const ladder: Ladder = {};
  let above = -Infinity;
  for (const rung of LADDER_RUNGS) {
    const sides = SIDES[rung].map((side) => pose[side]);
    const seen = MUST_SEE.has(rung) ? sides.filter((point) => point.visibility >= SEEN) : sides.filter((point) => point.y >= 0 && point.y <= photoHeight * (1 + PAST_FRAME));
    if (!seen.length) break;
    const y = seen.reduce((sum, point) => sum + point.y, 0) / seen.length;
    if (y <= above) return null;
    ladder[rung] = above = y;
  }
  return ladder;
}
