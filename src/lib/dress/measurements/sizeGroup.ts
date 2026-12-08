import type { SizeGroup } from "@/types/dress";

/** Size group by bust in mm (docs/drafting/measurements.md §4). */
export function sizeGroup(bust: number): SizeGroup {
  if (bust < 820) return "s6_8";
  if (bust < 940) return "s10_14";
  if (bust < 1070) return "s16_20";
  return "s22_26";
}
