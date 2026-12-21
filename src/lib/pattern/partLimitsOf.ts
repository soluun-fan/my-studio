import type { AddedPart, EdgePart, PartEdge } from "@/types/addedPart";
import { ADDED_PART_LIMITS } from "./addedPartLimits";

type Limits = Record<"depth" | "gather" | "flare", { min: number; max: number }>;

/** How far an edge part may be shaped where it is sewn: `ADDED_PART_LIMITS.on` of the garment edge it hangs from, a tier through the parts above it (`parts`, the garment's). */
export function partLimitsOf({ on }: Pick<EdgePart, "on">, parts: readonly AddedPart[] = []): Limits {
  let edge: string = on;
  // Each part comes after the one it hangs from, so the chain ends; a broken one falls back to the hem.
  for (let k = 0; k < parts.length && edge.startsWith("part-"); k++) edge = parts.find(({ id }) => id === edge)?.on ?? "hem";
  return ADDED_PART_LIMITS.on[edge in ADDED_PART_LIMITS.on ? (edge as PartEdge) : "hem"];
}
