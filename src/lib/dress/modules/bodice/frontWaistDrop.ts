import { cm } from "@/lib/dress/geometry/cm";
import type { SizeGroup } from "@/types/dress";

/** ALD p.29: drop the front waist at CF. DECISION(D-4) TODO(pattern-maker): 1 / 1 / 1.5 / 2 cm by group. */
const DROP_CM: Record<SizeGroup, number> = { s6_8: 1, s10_14: 1, s16_20: 1.5, s22_26: 2 };

export function frontWaistDrop(group: SizeGroup): number {
  return cm(DROP_CM[group]);
}
