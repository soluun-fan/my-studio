import type { CornerStyle, PieceAllowances } from "@/types/allowance";
import type { PatternPiece, PieceDraft } from "@/types/pattern";
import { allowanceCutLine } from "./allowanceCutLine";
import { flattenOutline } from "./flattenOutline";
import { outlineToPath } from "./outlineToPath";
import { pointsToPath } from "./pointsToPath";

const HEM_ALLOWANCE = 2.5;

/**
 * Adds the seam line, the cut line and bounds. Each edge's allowance is the garment's (`allowance`; hems 2.5 cm, fold edges
 * none) unless `edges` sets its own width and the style of the corner at its end (plan B6); fold edges never get one.
 */
export function finishPiece(draft: PieceDraft, allowance: number, edges?: PieceAllowances): PatternPiece {
  const { points, edgeKinds, segmentOf } = flattenOutline(draft.start, draft.outline);
  const offsets = edgeKinds.map((kind, i) => (kind === "fold" ? 0 : edges?.[segmentOf[i]]?.width ?? (kind === "hem" ? HEM_ALLOWANCE : allowance)));
  // A corner style belongs where a segment ends: at a polygon point where the segment changes.
  const corners = points.map((_, i): CornerStyle => {
    const before = segmentOf[(i - 1 + points.length) % points.length];
    return before === segmentOf[i] ? "mitred" : edges?.[before]?.corner ?? "mitred";
  });
  const cutPoints = allowanceCutLine(points, offsets, corners, edgeKinds.map((kind) => kind === "hem"));

  const xs = cutPoints.map((p) => p.x);
  const ys = cutPoints.map((p) => p.y);

  return {
    ...draft,
    seamPath: outlineToPath(draft.start, draft.outline),
    cutPath: pointsToPath(cutPoints),
    cutPoints,
    allowance,
    bounds: { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) },
    origin: { x: 0, y: 0 },
  };
}
