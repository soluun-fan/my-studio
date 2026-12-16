import { distance } from "@/lib/dress/geometry/distance";
import { removeOffsetLoops } from "@/lib/dress/geometry/removeOffsetLoops";
import { allowanceCutLine } from "@/lib/pattern/allowanceCutLine";
import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { CornerStyle } from "@/types/allowance";
import type { DressPiece, EdgeKind } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";
import { edgeAllowance } from "./edgeAllowance";

/**
 * Adds the cut line: the seam line offset outward by each edge's allowance (outlines run clockwise on screen).
 * Darts are closed for the cut line: it runs straight across the dart mouth with the allowance of the seam the
 * dart sits in. DECISION(D-17) TODO(pattern-maker): the dart "V bulge" (ALD p.32 rule 4) is not drawn yet.
 * Where a hem meets a seam (or a zip) the corner is turned back (D-47): the turned-up hem lies on the seam allowance.
 */
export function addCutLine(piece: DressPiece): DressPiece {
  const points: Point[] = [piece.start];
  const offsets: number[] = [];
  const kinds: EdgeKind[] = [];
  let from = piece.start;
  let lastOffset = 0;
  let insideDart = false;

  for (const segment of piece.outline) {
    if (segment.edge === "dart") {
      // First dart leg (to the apex) is skipped; the second ends at the far leg, joined across the mouth.
      if (insideDart) {
        offsets.push(lastOffset);
        kinds.push(kinds[kinds.length - 1] ?? "seam");
        points.push(segment.to);
      }
      insideDart = !insideDart;
      from = segment.to;
      continue;
    }
    const offset = edgeAllowance(segment.edge, piece.hemAllowance);
    const next = segment.kind === "line" ? [segment.to] : sampleCubic(from, segment.c1, segment.c2, segment.to).slice(1);
    for (const point of next) {
      if (distance(point, points[points.length - 1]) < 1e-3) continue;
      offsets.push(offset);
      kinds.push(segment.edge);
      points.push(point);
    }
    lastOffset = offset;
    from = segment.to;
  }

  // The outline ends at its start: drop the duplicate so the closing edge keeps its own offset.
  if (points.length > 1 && distance(points[points.length - 1], points[0]) < 1e-3) points.pop();
  const sewn = (kind: EdgeKind) => kind === "seam" || kind === "zip";
  const corners = points.map((_, i): CornerStyle => {
    const [before, after] = [kinds[(i - 1 + points.length) % points.length], kinds[i]];
    return (before === "hem" && sewn(after)) || (after === "hem" && sewn(before)) ? "turnedBack" : "mitred";
  });
  return { ...piece, cutLine: removeOffsetLoops(allowanceCutLine(points, offsets, corners, kinds.map((kind) => kind === "hem"))) };
}
