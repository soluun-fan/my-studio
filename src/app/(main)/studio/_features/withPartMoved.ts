import type { AddedPartId, PartEdge } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";

/** The spec with one part sewn onto another edge of the garment, or a patch onto its other side; what hangs from the part goes with it. */
export function withPartMoved(spec: GarmentSpec, id: AddedPartId, to: PartEdge | "front" | "back"): GarmentSpec {
  return { ...spec, addedParts: spec.addedParts?.map((part) => {
    if (part.id !== id) return part;
    if (part.kind === "patch") return to === "front" || to === "back" ? { ...part, on: to } : part;
    return to === "front" || to === "back" ? part : { ...part, on: to };
  }) };
}
