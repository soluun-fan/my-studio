import type { AddedPart } from "@/types/addedPart";
import { ADDED_PART_LIMITS } from "./addedPartLimits";
import { partLimitsOf } from "./partLimitsOf";

const held = (value: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, value));

/** A generated part with every number held inside what its place allows (`partLimitsOf`; `parts`: the garment's, for a tier's), so no drag, recipe or reading breaks the garment. */
export function heldPart<Part extends AddedPart>(part: Part, parts: readonly AddedPart[] = []): Part {
  if (part.kind === "edge") {
    const { depth, gather, flare } = partLimitsOf(part, parts);
    return { ...part, depth: held(part.depth, depth), gather: held(part.gather, gather), flare: held(part.flare, flare) };
  }
  if (part.kind === "binding") return { ...part, width: held(part.width, ADDED_PART_LIMITS.binding.width) };
  if (part.kind === "knots") return { ...part, count: Math.round(held(part.count, ADDED_PART_LIMITS.knots.count)) };
  const { width, depth } = ADDED_PART_LIMITS.patch, whole = { min: 0, max: 1 };
  return { ...part, at: { x: held(part.at.x, whole), y: held(part.at.y, whole) }, width: held(part.width, width), depth: held(part.depth, depth) };
}
