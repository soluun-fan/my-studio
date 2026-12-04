import { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import { armSegments } from "./armSegments";

/**
 * Moves a point that lies inside the arm straight out from the arm's axis to `clearance` metres off its surface
 * (following the drawn arm's swell). Used on sleeve cloth, which surrounds the arm.
 */
export function clearOfArm(point: Vector3, arm: ArmRig, clearance: number): Vector3 {
  for (const { from, to, startRadius, endRadius } of armSegments(arm)) {
    const axis = to.clone().sub(from);
    const t = Math.min(1, Math.max(0, point.clone().sub(from).dot(axis) / axis.lengthSq()));
    const centre = from.clone().addScaledVector(axis, t);
    const radius = startRadius + (endRadius - startRadius) * t + clearance;
    const offset = point.clone().sub(centre);
    if (offset.length() >= radius) continue;
    if (offset.lengthSq() < 1e-12) offset.set(arm.side, 0, 0);
    point.copy(centre.addScaledVector(offset.normalize(), radius));
  }
  return point;
}
