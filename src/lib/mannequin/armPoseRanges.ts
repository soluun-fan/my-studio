import type { ArmAngles } from "@/types/garment3d";

/**
 * How far each arm angle may be set (degrees): raised from hanging to above the shoulder, swung either way, the elbow from straight to
 * well bent. The arm still opens further from the body when it would touch it (`posedArm`), so cloth always has room.
 */
export const ARM_POSE_RANGES: Record<keyof ArmAngles, { min: number; max: number }> = {
  raise: { min: 0, max: 110 },
  swing: { min: -60, max: 70 },
  elbow: { min: 0, max: 130 },
};
