import { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

/**
 * Moves a point that lies inside the arm straight out from the arm's axis to `clearance` metres off its surface
 * (radii taper from deltoid to elbow to wrist as on the mannequin). Used on sleeve cloth, which surrounds the arm.
 */
export function clearOfArm(point: Vector3, arm: ArmRig, clearance: number): Vector3 {
  const { radii } = arm;
  const segments: [Vector3, Vector3, number, number][] = [
    [arm.joint, arm.elbow, radii.deltoid, radii.elbow],
    [arm.elbow, arm.wrist, radii.elbow, radii.wrist],
  ];
  for (const [from, to, startRadius, endRadius] of segments) {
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
