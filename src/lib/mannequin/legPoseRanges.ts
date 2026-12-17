import type { LegAngles } from "@/types/garment3d";

/**
 * How far each leg angle may be set (degrees): the thigh from a step back to raised well forward, spread from standing to wide apart
 * (never across the other leg), the knee from straight to well bent. The hips stay where they are.
 */
export const LEG_POSE_RANGES: Record<keyof LegAngles, { min: number; max: number }> = {
  hip: { min: -30, max: 80 },
  spread: { min: 0, max: 40 },
  knee: { min: 0, max: 110 },
};
