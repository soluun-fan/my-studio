import type { ChartMeasurements } from "@/types/dress";

/**
 * The sizes a dress is graded to (plan B10): ALD p.13 standard women's chart, the sizes docs/drafting/measurements.md §2 gives,
 * in cm as printed. Grading is drafting the block again at each size, never grade rules of our own.
 * TODO(pattern-maker) (D-44): measurements.md has no wrist, waist-to-knee or waist-to-floor column for these sizes, so every size
 * borrows ALD_12_HS's (16, 58.5, 104): sleeve ends and skirt lengths do not grade until the full p.13 columns are copied in.
 */
const STAND_IN = { wrist: 16, waistToKnee: 58.5, waistToFloor: 104 };

export const ALD_STANDARD_SIZES_CM: Record<string, ChartMeasurements> = {
  "8": { bust: 80, waist: 64, hips: 88, backWidth: 32.4, chest: 30, shoulder: 11.75, neck: 35, dart: 5.8, topArm: 26, napeToWaist: 40.2, frontShoulderToWaist: 40.2, armscyeDepth: 20.2, waistToHip: 20, sleeveLength: 57.5, ...STAND_IN },
  "12": { bust: 88, waist: 72, hips: 96, backWidth: 34.4, chest: 32.4, shoulder: 12.25, neck: 37, dart: 7, topArm: 28.4, napeToWaist: 41, frontShoulderToWaist: 41, armscyeDepth: 21, waistToHip: 20.6, sleeveLength: 58.5, ...STAND_IN },
  "16": { bust: 96, waist: 80, hips: 104, backWidth: 36.4, chest: 34.8, shoulder: 12.75, neck: 39, dart: 8.2, topArm: 30.8, napeToWaist: 41.8, frontShoulderToWaist: 42.3, armscyeDepth: 21.8, waistToHip: 21.2, sleeveLength: 59.5, ...STAND_IN },
  "20": { bust: 104, waist: 88, hips: 112, backWidth: 38.4, chest: 37.2, shoulder: 13.25, neck: 41, dart: 9.4, topArm: 33.2, napeToWaist: 42.6, frontShoulderToWaist: 44.1, armscyeDepth: 22.6, waistToHip: 21.8, sleeveLength: 60.25, ...STAND_IN },
  "24": { bust: 116, waist: 100, hips: 122, backWidth: 41.2, chest: 40.8, shoulder: 13.9, neck: 43.8, dart: 10.6, topArm: 37.2, napeToWaist: 43.4, frontShoulderToWaist: 45.9, armscyeDepth: 23.8, waistToHip: 22.4, sleeveLength: 60.75, ...STAND_IN },
};
