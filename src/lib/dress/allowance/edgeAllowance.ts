import { cm } from "@/lib/dress/geometry/cm";
import type { EdgeKind } from "@/types/dressPattern";

/**
 * Seam allowance per edge kind (adaptations.md §5), in mm. Hems use the piece's own hem allowance.
 * DECISION(D-1) TODO(pattern-maker): enclosed seams 1.0 cm (SPEC §13 2b).
 */
const ALLOWANCE_CM: Record<Exclude<EdgeKind, "hem" | "dart">, number> = {
  seam: 1.5,
  enclosed: 1.0,
  armhole: 1.0,
  zip: 2.0,
  fold: 0,
};

export function edgeAllowance(edge: EdgeKind, hemAllowance: number): number {
  if (edge === "hem") return hemAllowance;
  if (edge === "dart") return 0;
  return cm(ALLOWANCE_CM[edge]);
}
