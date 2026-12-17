import type { LegAngles } from "@/types/garment3d";

/**
 * How far each leg angle may be set (degrees): a stance, not a sit. A small step forward or back, feet apart, the knee a little bent;
 * never across the other leg. Held this small because trousers on a thigh raised further (or bent deeper) tangle at the crotch
 * (cloth through cloth, `tests/garment/legPoseDrape.test.ts`); widen once that contact is fixed. The hips stay where they are.
 */
export const LEG_POSE_RANGES: Record<keyof LegAngles, { min: number; max: number }> = {
  hip: { min: -15, max: 15 },
  spread: { min: 0, max: 15 },
  knee: { min: 0, max: 20 },
};
