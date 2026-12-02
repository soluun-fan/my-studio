import type { ChartMeasurements } from "@/types/dress";
import { ALD_STANDARD_CHART_CM } from "./aldStandardChart";

/** ALD p.13 extra columns for the same sizes (measurements.md §2), in cm. */
const EXTRA_CM: Record<string, Pick<ChartMeasurements, "waist" | "hips" | "topArm" | "frontShoulderToWaist" | "sleeveLength">> = {
  size8: { waist: 64, hips: 88, topArm: 26, frontShoulderToWaist: 40.2, sleeveLength: 57.5 },
  size12: { waist: 72, hips: 96, topArm: 28.4, frontShoulderToWaist: 41, sleeveLength: 58.5 },
  size16: { waist: 80, hips: 104, topArm: 30.8, frontShoulderToWaist: 42.3, sleeveLength: 59.5 },
  size20: { waist: 88, hips: 112, topArm: 33.2, frontShoulderToWaist: 44.1, sleeveLength: 60.25 },
  size24: { waist: 100, hips: 122, topArm: 37.2, frontShoulderToWaist: 45.9, sleeveLength: 60.75 },
};

/**
 * Full chart profiles for engine tests, in cm. The measurements.md excerpt of the p.13 chart has no wrist,
 * waist-to-knee or waist-to-floor columns: test-only stand-ins borrowed from ALD_12_HS.
 */
export const ALD_CHART_PROFILES_CM: Record<string, ChartMeasurements> = Object.fromEntries(
  Object.entries(ALD_STANDARD_CHART_CM).map(([size, block]) => [
    size,
    { ...block, ...EXTRA_CM[size], wrist: 16, waistToKnee: 58.5, waistToFloor: 104 },
  ]),
);
