import type { AddedPartId, EdgePart, PatchPart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { ADDED_PART_LIMITS } from "./addedPartLimits";

/** The numbers a drag, a slider or a rename may change; those a part's kind does not have are ignored. */
export type PartChange = Partial<Pick<EdgePart, "depth" | "gather" | "flare" | "name"> & Pick<PatchPart, "at" | "width">>;

const held = (value: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, value));

/** The spec with one generated part reshaped, every number held inside `ADDED_PART_LIMITS`, so a drag can never break the garment. */
export function withPartChanged(spec: GarmentSpec, id: AddedPartId, change: PartChange): GarmentSpec {
  const { edge, patch } = ADDED_PART_LIMITS;
  const addedParts = spec.addedParts?.map((part) => {
    if (part.id !== id) return part;
    const name = change.name ?? part.name;
    const named = name === undefined ? part : { ...part, name };
    if (named.kind === "edge") {
      return { ...named, depth: held(change.depth ?? named.depth, edge.depth), gather: held(change.gather ?? named.gather, edge.gather), flare: held(change.flare ?? named.flare, edge.flare) };
    }
    const at = change.at ?? named.at, whole = { min: 0, max: 1 };
    return { ...named, at: { x: held(at.x, whole), y: held(at.y, whole) }, width: held(change.width ?? named.width, patch.width), depth: held(change.depth ?? named.depth, patch.depth) };
  });
  return addedParts ? { ...spec, addedParts } : spec;
}
