import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import type { ChartMeasurements } from "@/types/dress";

type Labels = { sampleProfile: string; customProfile: string };

/** Identify whether the current values exactly match the built-in ALD 12 example. */
export function getProfileLabel(measurements: ChartMeasurements, labels: Labels): string {
  const keys = Object.keys(DRESS_DEMO_PROFILE_CM) as (keyof ChartMeasurements)[];
  const matchesExample = keys.every((key) => measurements[key] === DRESS_DEMO_PROFILE_CM[key]);
  return matchesExample ? labels.sampleProfile : labels.customProfile;
}
