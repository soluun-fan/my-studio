import { gradeDress } from "@/lib/dress/assemble/gradeDress";
import { ALD_STANDARD_SIZES_CM } from "@/lib/dress/measurements/aldStandardSizes";
import type { ChartMeasurements } from "@/types/dress";

export type SizeChoice = { size: string; measurements: ChartMeasurements; drafts: boolean };

/**
 * The sizes the size picker offers (plan B10): `gradeDress`'s sizes for this design, smallest first, each with the chart
 * measurements it was drafted from (cm) and whether the engine could draft it. Picking one sets those measurements, so the
 * redrafted pattern is exactly `gradeDress`'s draft at that size.
 */
export function sizeChoices(design: unknown, sizes: Record<string, ChartMeasurements> = ALD_STANDARD_SIZES_CM): SizeChoice[] {
  return gradeDress(design, sizes).map(({ size, result }) => ({ size, measurements: sizes[size], drafts: result.status === "ok" }));
}
