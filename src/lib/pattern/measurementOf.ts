import type { MeasurementKey, Measurements } from "@/types/pattern";
import { chartShoulderWidth } from "./chartShoulderWidth";

/** A measurement's value: the хантааз's shoulder width, when not measured, is the size chart's at its bust (D-106). */
export function measurementOf(measurements: Measurements, key: MeasurementKey): number {
  if (key !== "shoulder") return measurements[key];
  return measurements.shoulder ?? Math.round(chartShoulderWidth(measurements.chest) * 2) / 2;
}
