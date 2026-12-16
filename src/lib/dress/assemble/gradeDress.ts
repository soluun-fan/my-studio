import { ALD_STANDARD_SIZES_CM } from "@/lib/dress/measurements/aldStandardSizes";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import type { ChartMeasurements } from "@/types/dress";
import type { GradedSize } from "@/types/dressGrading";
import { assembleDress } from "./assembleDress";

/**
 * A design graded over a size chart (plan B10), smallest first: the whole draft is made again from each size's measurements
 * (ALD p.13 chart by default, in cm), so seams, notches and checks come from the drafting itself at every size, not from moving
 * points by grade rules. A size the engine cannot draft comes back refused with its reasons, like any other.
 */
export function gradeDress(design: unknown, sizes: Record<string, ChartMeasurements> = ALD_STANDARD_SIZES_CM): GradedSize[] {
  return Object.entries(sizes)
    .sort(([, a], [, b]) => a.bust - b.bust)
    .map(([size, measurements]) => ({ size, result: assembleDress(design, measurementsCmToMm(measurements)) }));
}
