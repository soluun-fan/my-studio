import { outlineSegments } from "@/lib/pattern/outlineSegments";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";

/**
 * Whether an edge picked in 2D is sewn already, so a tie sewn to it would be left out of the drape (`sewUserSeams` skips a seam on
 * a sewn edge). Sewn by hand: a seam of `spec.seams.added` has a span on that edge. Drafted: a seam the list measured
 * (`draftIds`, as `front.sideLeft~back.sideLeft`), not unpicked, joins this piece's edge of that name. An edge without a name
 * (sleeve, band, drawn pieces) counts as sewn only by hand: the draft's seams cannot be told for it here.
 */
export function isEdgeSewn(spec: GarmentSpec, pattern: DraftedPattern, edge: PickedSegment, draftIds: readonly string[]): boolean {
  const byHand = (spec.seams?.added ?? []).some((seam) => [...seam.a, ...seam.b].some((side) =>
    side.piece === edge.piece && Math.min(side.from.segment, side.to.segment) <= edge.index && edge.index <= Math.max(side.from.segment, side.to.segment)));
  if (byHand) return true;
  const piece = pattern.pieces.find(({ id }) => id === edge.piece);
  const name = piece && outlineSegments(piece)[edge.index]?.segment.edge;
  if (!name) return false;
  const removed = new Set(spec.seams?.removed ?? []);
  return draftIds.some((id) => !removed.has(id) && id.split("~").some((side) => {
    const [pieceKey = "", edgeName = ""] = side.split(".");
    return pieceKey.startsWith(edge.piece) && edgeName.startsWith(name);
  }));
}
