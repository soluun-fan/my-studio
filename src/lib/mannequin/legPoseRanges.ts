import type { LegAngles } from "@/types/garment3d";

/**
 * How far each leg angle may be set (degrees): a stance and a stride, not a sit. A step forward or back, feet apart, the knee bent;
 * never across the other leg. Trousers stay clear of themselves at every corner of it (`tests/garment/legPoseDrape.test.ts`); a thigh
 * at 45° with the knee at 45° still crossed itself once at the crotch (2026-12-18). The hips stay where they are.
 */
export const LEG_POSE_RANGES: Record<keyof LegAngles, { min: number; max: number }> = {
  hip: { min: -20, max: 35 },
  spread: { min: 0, max: 25 },
  knee: { min: 0, max: 30 },
};
