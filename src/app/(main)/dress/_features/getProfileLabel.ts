import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import type { ChartMeasurements } from "@/types/dress";
import { chartSizeOf } from "./chartSizeOf";

type Labels = { sampleProfile: string; customProfile: string; chartSize: string };

/** Name the profile: the built-in ALD 12 example, a standard chart size picked on the size picker (B10), or custom. */
export function getProfileLabel(measurements: ChartMeasurements, labels: Labels): string {
  const keys = Object.keys(DRESS_DEMO_PROFILE_CM) as (keyof ChartMeasurements)[];
  if (keys.every((key) => measurements[key] === DRESS_DEMO_PROFILE_CM[key])) return labels.sampleProfile;
  const size = chartSizeOf(measurements);
  return size ? labels.chartSize.replace("{size}", size) : labels.customProfile;
}
