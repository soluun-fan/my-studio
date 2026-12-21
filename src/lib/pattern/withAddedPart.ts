import type { AddedPart, EdgePart, PatchPart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { ADDED_PART_LIMITS } from "./addedPartLimits";
import { heldPart } from "./heldPart";

/** The spec with a new part after its others, its id given here and its numbers held inside its limits; the same spec when it already has the most a garment may have. */
export function withAddedPart(spec: GarmentSpec, part: Omit<EdgePart, "id"> | Omit<PatchPart, "id">): GarmentSpec {
  const parts = spec.addedParts ?? [];
  if (parts.length >= ADDED_PART_LIMITS.most) return spec;
  const last = Math.max(0, ...parts.map(({ id }) => Number(id.slice("part-".length))));
  return { ...spec, addedParts: [...parts, heldPart({ ...part, id: `part-${last + 1}` } as AddedPart, parts)] };
}
