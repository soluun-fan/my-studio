import { cm } from "@/lib/dress/geometry/cm";
import type { ChartMeasurements } from "@/types/dress";
import type { DressDesign } from "@/types/dressPattern";

/** Finished skirt length from the waist (skirt-and-dress.md §1), in mm. TODO(pattern-maker): confirm offsets. */
export function skirtLength(length: DressDesign["length"], m: ChartMeasurements): number {
  if (length === "mini") return m.waistToKnee - cm(15);
  if (length === "knee") return m.waistToKnee;
  if (length === "midi") return m.waistToKnee + cm(15);
  if (length === "ankle") return m.waistToFloor - cm(7);
  return m.waistToFloor - cm(1);
}
