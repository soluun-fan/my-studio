import type { AddedPart, EdgePart, PartEdge } from "@/types/addedPart";
import { ADDED_PART_LIMITS } from "./addedPartLimits";

type Limits = Record<"depth" | "gather" | "flare", { min: number; max: number }>;

/** A sailor collar lies flat over the shoulders (D-67): neither gathered nor flared more than lying there takes. */
const FLAT = { min: 1, max: 1 };

/**
 * How far an edge part may be shaped where it is sewn: `ADDED_PART_LIMITS.on` of the garment edge it hangs from, a tier through the
 * parts above it (`parts`, the garment's); a sailor collar only as deep.
 */
export function partLimitsOf({ on, look }: Pick<EdgePart, "on" | "look">, parts: readonly AddedPart[] = []): Limits {
  if (look === "sailorCollar") return { ...limitsOn(on, parts), gather: FLAT, flare: FLAT };
  return limitsOn(on, parts);
}

function limitsOn(on: EdgePart["on"], parts: readonly AddedPart[]): Limits {
  let edge: string = on;
  // Each part comes after the one it hangs from, so the chain ends; a broken one falls back to the hem.
  for (let k = 0; k < parts.length && edge.startsWith("part-"); k++) edge = parts.find(({ id }) => id === edge)?.on ?? "hem";
  return ADDED_PART_LIMITS.on[edge in ADDED_PART_LIMITS.on ? (edge as PartEdge) : "hem"];
}
