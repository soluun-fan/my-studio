import type { ClothLimb } from "@/types/cloth";
import type { ArmRig } from "@/types/garment3d";
import { armSegments } from "./armSegments";

/** The arm plate as a collider: the arm's first capsule, shoulder joint to the end of the deltoid's swell. */
export function armPlateLimb(rig: ArmRig, besideBodyY: number): ClothLimb {
  const { from, to, startRadius, endRadius } = armSegments(rig)[0];
  return { ax: from.x, ay: from.y, az: from.z, bx: to.x, by: to.y, bz: to.z, ra: startRadius, rb: endRadius, besideBodyY };
}
