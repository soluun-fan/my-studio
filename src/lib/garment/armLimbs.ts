import type { ClothLimb } from "@/types/cloth";
import type { ArmRig, MannequinDisplay } from "@/types/garment3d";
import { armSegments } from "./armSegments";

/** How many of an arm's segments, from the shoulder down, the mannequin has. A bare torso has none: these stand in while it is dressed (`sleeveSupport`). */
const SEGMENTS: Record<MannequinDisplay, number> = { torso: 2, shoulders: 2, full: Infinity, none: Infinity };

/** The mannequin's arms as tapered capsules, as far as they go; below `besideBodyY` they hang beside the body. `coversHands`: see `armSegments`. */
export function armLimbs(arms: ArmRig[], besideBodyY: number, display: MannequinDisplay, coversHands = false): ClothLimb[] {
  return arms.flatMap((arm) => armSegments(arm, coversHands).slice(0, SEGMENTS[display])).map(({ from, to, startRadius, endRadius }) => ({
    ax: from.x, ay: from.y, az: from.z, bx: to.x, by: to.y, bz: to.z, ra: startRadius, rb: endRadius, besideBodyY,
  }));
}
