import type { AddedPart, AddedPartId, EdgePart, KnotPart, PatchPart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { heldPart } from "./heldPart";

/** The numbers a drag, a slider or a rename may change; those a part's kind does not have are ignored. */
export type PartChange = Partial<Pick<EdgePart, "depth" | "gather" | "flare" | "name"> & Pick<PatchPart, "at" | "width"> & Pick<KnotPart, "count">>;

/** The spec with one generated part reshaped, every number held inside its limits (`heldPart`), so a drag can never break the garment. */
export function withPartChanged(spec: GarmentSpec, id: AddedPartId, { depth, gather, flare, at, width, count, name }: PartChange): GarmentSpec {
  const addedParts = spec.addedParts?.map((part): AddedPart => {
    if (part.id !== id) return part;
    const named = name === undefined ? part : { ...part, name };
    if (named.kind === "edge") return heldPart({ ...named, depth: depth ?? named.depth, gather: gather ?? named.gather, flare: flare ?? named.flare }, spec.addedParts);
    // A binding is as wide as it shows; knot buttons are counted.
    if (named.kind === "binding") return heldPart({ ...named, width: width ?? named.width });
    if (named.kind === "knots") return heldPart({ ...named, count: count ?? named.count });
    return heldPart({ ...named, at: at ?? named.at, width: width ?? named.width, depth: depth ?? named.depth });
  });
  return addedParts ? { ...spec, addedParts } : spec;
}
