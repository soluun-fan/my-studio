import type { AddedPartId, PartEdge, PartShape } from "@/types/addedPart";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import { partCut } from "./partCut";
import { PART_CUT_LIMITS } from "./partCutLimits";
import { partEdgeLength } from "./partEdgeLength";
import { patchPlaceOf } from "./patchPlaceOf";
import { trimShapeOf } from "@/lib/ornaments/trimShapeOf";

/**
 * How each generated part of the spec is cut on this pattern (as drafted and edited), in order: a tier from the free edge of the part
 * it hangs from. A part the garment cannot take (no such edge, no room for the patch, its parent left out, or past the cloth all
 * parts together may use) is left out, with the tiers under it; it stays in the spec.
 */
export function partShapes(spec: GarmentSpec, pattern: Pick<DraftedPattern, "pieces">): Map<AddedPartId, PartShape> {
  const shapes = new Map<AddedPartId, PartShape>();
  const edges = partEdgesOf(spec);
  /** Parts lying over the shoulders, and the tiers under them. */
  const turns = new Map<string, number>();
  let cloth = 0;
  for (const part of spec.addedParts ?? []) {
    if (part.kind === "patch") {
      const place = patchPlaceOf(part, pattern, [...shapes.values()].filter((shape) => shape.kind === "patch"));
      if (place) shapes.set(part.id, place);
      continue;
    }
    if (part.kind === "binding" || part.kind === "knots") {
      // One binding to an edge, one row of knot buttons (D-71).
      const trim = [...shapes.values()].some((shape) => shape.kind === part.kind && shape.on === part.on) ? undefined : trimShapeOf(spec, part);
      if (trim) shapes.set(part.id, trim);
      continue;
    }
    const parent = part.on.startsWith("part-") ? shapes.get(part.on as AddedPartId) : undefined;
    // A sailor collar's free edge is not one length all round: nothing hangs from it.
    if (parent?.kind === "edge" && parent.sailor) continue;
    const edge = parent?.kind === "edge" ? { length: parent.free * parent.panels, rings: parent.rings, turn: turns.get(part.on) }
      : edges.includes(part.on as PartEdge) ? partEdgeLength(pattern, part.on as PartEdge) : undefined;
    // One edge takes one part: a second would lie in the same seam.
    if (!edge || [...shapes.values()].some((shape) => shape.kind === "edge" && shape.on === part.on)) continue;
    const plain = partCut(part, edge.length, edge.rings, edge.turn);
    // A sailor collar lies out over the shoulders, so it needs a neckline that turns there (D-67), and is cut in two halves.
    const isSailor = part.look === "sailorCollar" && "front" in edge && edge.front && plain.panels === 2 && plain.rings === 1;
    const cut = isSailor ? { ...plain, sailor: { front: edge.front! } } : plain;
    cloth += ((cut.sewn + cut.free) / 2) * cut.depth * cut.panels * cut.rings;
    if (cloth > PART_CUT_LIMITS.area) break;
    if (edge.turn) turns.set(part.id, edge.turn);
    shapes.set(part.id, cut);
  }
  return shapes;
}
