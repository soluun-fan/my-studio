import type { Vector3 } from "three";
import type { ArmAngles } from "@/types/garment3d";
import { ARM_POSE_RANGES } from "./armPoseRanges";

const toDegrees = (value: number) => (value * 180) / Math.PI;
const within = (key: keyof ArmAngles, value: number) => Math.round(Math.min(ARM_POSE_RANGES[key].max, Math.max(ARM_POSE_RANGES[key].min, value)));

/**
 * The hand pose (degrees) of an arm whose upper arm points along `along` and forearm along `forearm`: `armFromAngles` turned round,
 * kept within the angles the controls allow. A raise past level reads as such while the arm is not swung behind the body.
 */
export function armAnglesOf(side: 1 | -1, along: Vector3, forearm: Vector3): ArmAngles {
  const upper = along.clone().normalize();
  const sign = -upper.y >= -0.05 ? 1 : -1;
  const level = Math.hypot(upper.y, upper.z);
  const raise = toDegrees(Math.atan2(side * upper.x, sign * level));
  const swing = level < 1e-6 ? 0 : toDegrees(Math.atan2(sign * upper.z, -sign * upper.y));
  return { raise: within("raise", raise), swing: within("swing", swing), elbow: within("elbow", toDegrees(upper.angleTo(forearm))) };
}
