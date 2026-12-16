import { ALD_STANDARD_SIZES_CM } from "@/lib/dress/measurements/aldStandardSizes";
import type { ChartMeasurements } from "@/types/dress";

/**
 * The chart size (plan B10, D-44) whose measurements these are, value for value, or null when any differs: a size picked
 * and then edited by hand reads as custom. Derived from the measurements, so saved projects and undo need no extra field.
 */
export function chartSizeOf(measurements: ChartMeasurements, sizes: Record<string, ChartMeasurements> = ALD_STANDARD_SIZES_CM): string | null {
  const keys = Object.keys(measurements) as (keyof ChartMeasurements)[];
  const match = Object.entries(sizes).find(([, chart]) => keys.every((key) => chart[key] === measurements[key]));
  return match ? match[0] : null;
}
