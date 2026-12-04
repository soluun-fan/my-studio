import type { ClothLimb } from "@/types/cloth";
import type { ArmRig } from "@/types/garment3d";
import { armSegments } from "./armSegments";

/** The mannequin arms as tapered capsules matching the drawn limbs; below `besideBodyY` they hang beside the body. */
export function armLimbs(arms: ArmRig[], besideBodyY: number): ClothLimb[] {
  return arms.flatMap(armSegments).map(({ from, to, startRadius, endRadius }) => ({
    ax: from.x, ay: from.y, az: from.z, bx: to.x, by: to.y, bz: to.z, ra: startRadius, rb: endRadius, besideBodyY,
  }));
}
