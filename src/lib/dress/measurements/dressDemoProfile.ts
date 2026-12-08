import type { ChartMeasurements } from "@/types/dress";

/**
 * Dress studio demo profile until saved profiles exist (M2): ALD's own worked example, high-street chart p.12,
 * size 12 (docs/drafting/measurements.md §2, fixture ALD_12_HS). In cm, as printed in the book.
 */
export const DRESS_DEMO_PROFILE_CM: ChartMeasurements = {
  bust: 88, waist: 68, hips: 94, backWidth: 34.4, chest: 32.4, shoulder: 12.25, neck: 37, dart: 7,
  topArm: 28.5, wrist: 16, napeToWaist: 41, frontShoulderToWaist: 41, armscyeDepth: 21, waistToHip: 20.6,
  waistToKnee: 58.5, waistToFloor: 104, sleeveLength: 58.5,
};
