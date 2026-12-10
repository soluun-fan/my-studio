import type { DeelInput } from "@/types/deel";

/**
 * Starting entries until the wearer types their own, in cm. Ease and flare are inside the textbooks' ranges (DT9 p.25,
 * DT11 p.97); waist and hip lines are the Oyunjargal Dash video's example; the measurements are an example woman, not from a source.
 */
export const DEEL_DEMO_INPUT: DeelInput = {
  measurements: { length: 120, sleeve: 76, bust: 92, hip: 98, neck: 36, wrist: 16 },
  options: { fittedWaist: false, bodyEase: 5, hemFlare: 7, sleeveEase: 4, napeToWaist: 42, waistToHip: 23 },
};
