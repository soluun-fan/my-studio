import type { ViewerFrame } from "@/types/garment3d";

/** Room left beside a hand (m), so it does not touch the picture's edge. */
const SIDE_ROOM = 0.04;

/**
 * A garment's frame grown to take in arms posed by hand (`armReach`): as wide as the hands reach, and high enough that a raised
 * hand stays in the picture. Arms inside the frame change nothing; hanging hands below the hem are cut off as they always were.
 */
export function framedWithArms(frame: ViewerFrame, reach: { halfWidth: number; topY: number }): ViewerFrame {
  const width = Math.max(frame.width, 2 * (reach.halfWidth + SIDE_ROOM));
  const topY = Math.max(frame.topY, reach.topY - frame.headroom);
  return { ...frame, width, topY };
}
