import type { AddedPartId, PartPlace } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { trimEdgesOf } from "@/lib/ornaments/trimEdgesOf";

/**
 * The spec with one part sewn onto another edge of the garment, or a patch onto its other side; what hangs from the part goes with it.
 * A binding (D-73) moves only to another edge it can wrap; knot buttons stay down the opening.
 */
export function withPartMoved(spec: GarmentSpec, id: AddedPartId, to: PartPlace): GarmentSpec {
  return { ...spec, addedParts: spec.addedParts?.map((part) => {
    if (part.id !== id) return part;
    if (part.kind === "patch") return to === "front" || to === "back" ? { ...part, on: to } : part;
    if (part.kind === "binding") { const edge = trimEdgesOf(spec).find((one) => one === to); return edge ? { ...part, on: edge } : part; }
    if (part.kind === "knots" || to === "front" || to === "back" || to === "opening" || to === "collarEdge") return part;
    return { ...part, on: to };
  }) };
}
