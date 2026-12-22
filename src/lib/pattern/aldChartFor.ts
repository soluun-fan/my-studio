import { ALD_STANDARD_SIZES_CM } from "@/lib/dress/measurements/aldStandardSizes";
import type { ChartMeasurements } from "@/types/dress";

type ChartKey = "backWidth" | "shoulder" | "neck" | "napeToWaist" | "armscyeDepth" | "waistToHip" | "chest" | "dart";

/**
 * The measurements the Size tab does not ask for, from ALD's standard women's chart (p.13, measurements.md §2) at the wearer's
 * bust (cm): read straight between the two nearest printed sizes, and on along the last two past either end (D-60).
 * TODO(pattern-maker): the chart is women's; a man's jacket needs the ALDM chart.
 */
export function aldChartFor(bust: number): Record<ChartKey, number> {
  const sizes = Object.values(ALD_STANDARD_SIZES_CM).sort((a, b) => a.bust - b.bust);
  const above = Math.min(sizes.length - 1, Math.max(1, sizes.findIndex((size) => size.bust >= bust) === -1 ? sizes.length - 1 : sizes.findIndex((size) => size.bust >= bust)));
  const [low, high] = [sizes[above - 1], sizes[above]], share = (bust - low.bust) / (high.bust - low.bust);
  const at = (key: keyof ChartMeasurements & ChartKey) => low[key] + (high[key] - low[key]) * share;
  return { backWidth: at("backWidth"), shoulder: at("shoulder"), neck: at("neck"), napeToWaist: at("napeToWaist"), armscyeDepth: at("armscyeDepth"), waistToHip: at("waistToHip"), chest: at("chest"), dart: at("dart") };
}
