import type { DressDesign } from "@/types/dressPattern";

/** DECISION(D-14) TODO(pattern-maker): gathered fullness by fabric (skirt-and-dress.md §7 ranges, midpoints). */
const FULLNESS: Record<DressDesign["fabric"], number> = { light_woven: 2.25, medium_woven: 1.8, heavy_woven: 1.5 };

export function gatheredFullness(fabric: DressDesign["fabric"]): number {
  return FULLNESS[fabric];
}
