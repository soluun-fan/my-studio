import type { CornerStyle, PieceAllowances } from "@/types/allowance";
import type { PatternPiece, PieceDraft } from "@/types/pattern";
import { allowanceCutLine } from "./allowanceCutLine";
import { flattenOutline } from "./flattenOutline";
import { HEM_ALLOWANCE } from "./hemAllowance";
import { outlineToPath } from "./outlineToPath";
import { pointsToPath } from "./pointsToPath";

/**
 * Adds the seam line, the cut line and bounds. Each edge's allowance is the garment's (`allowance`; hems 2.5 cm, fold edges
 * none; or the book's, `bookAllowances`) unless `edges` sets its own width and the style of the corner at its end (plan B6); fold edges never get one.
 * Hem corners are turned back by default (D-47).
 */
export function finishPiece(draft: PieceDraft, allowance: number, edges?: PieceAllowances): PatternPiece {
  const { points, edgeKinds, segmentOf } = flattenOutline(draft.start, draft.outline);
  const book = (i: number) => { const name = draft.outline[segmentOf[i]]?.edge; return name === undefined ? undefined : draft.bookAllowances?.[name]; };
  const offsets = edgeKinds.map((kind, i) => (kind === "fold" ? 0 : edges?.[segmentOf[i]]?.width ?? book(i) ?? (kind === "hem" ? HEM_ALLOWANCE : allowance)));
  // A corner style belongs where a segment ends: at a polygon point where the segment changes. Where a hem meets a seam it is
  // turned back unless set by hand (D-47), so the turned-up hem lies on the seam allowance; other corners are mitred.
  const corners = points.map((_, i): CornerStyle => {
    const k = (i - 1 + points.length) % points.length, before = segmentOf[k];
    if (before === segmentOf[i]) return "mitred";
    const kinds = [edgeKinds[k], edgeKinds[i]];
    const isHemCorner = kinds.includes("hem") && kinds.includes("seam");
    return edges?.[before]?.corner ?? (isHemCorner ? "turnedBack" : "mitred");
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
