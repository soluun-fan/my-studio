import { distance } from "@/lib/dress/geometry/distance";
import { removeOffsetLoops } from "@/lib/dress/geometry/removeOffsetLoops";
import { allowanceCutLine } from "@/lib/pattern/allowanceCutLine";
import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { CornerStyle } from "@/types/allowance";
import type { DressPiece, EdgeKind } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";
import { dartMouthPeak } from "./dartMouthPeak";
import { edgeAllowance } from "./edgeAllowance";

/**
 * Adds the cut line: the seam line offset outward by each edge's allowance (outlines run clockwise on screen).
 * Darts are closed for the cut line: it runs across the dart mouth with the allowance of the seam the dart sits in, through
 * the "V" of ALD p.32 rule 4 (`dartMouthPeak`), so the seam is straight when the dart is closed and pressed (D-48).
 * VERIFY(ALD p.32): vertical darts pressed toward the centre (the fold or zip edge), others downward.
 * Where a hem meets a seam (or a zip) the corner is turned back (D-47): the turned-up hem lies on the seam allowance.
 */
export function addCutLine(piece: DressPiece): DressPiece {
  const points: Point[] = [piece.start];
  const offsets: number[] = [];
  const kinds: EdgeKind[] = [];
  let from = piece.start;
  let lastOffset = 0;
  let insideDart = false;
  let apex: Point = piece.start;
  const darts: { first: number; apex: Point }[] = [];
  const centreXs: number[] = [];

  for (const segment of piece.outline) {
    if (segment.edge === "dart") {
      // First dart leg (to the apex) is skipped; the second ends at the far leg, joined across the mouth.
      if (insideDart) {
        darts.push({ first: points.length - 1, apex });
        offsets.push(lastOffset);
        kinds.push(kinds[kinds.length - 1] ?? "seam");
        points.push(segment.to);
      } else apex = segment.to;
      insideDart = !insideDart;
      from = segment.to;
      continue;
    }
    const offset = edgeAllowance(segment.edge, piece.hemAllowance);
    if (segment.edge === "fold" || segment.edge === "zip") centreXs.push(from.x, segment.to.x);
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
  const centreX = centreXs.length ? centreXs.reduce((sum, x) => sum + x, 0) / centreXs.length : null;
  // Latest dart first, so the indexes of the earlier ones still hold when a peak is put in.
  for (const { first, apex: tip } of [...darts].reverse()) {
    const [one, two] = [points[first], points[(first + 1) % points.length]];
    const isVertical = Math.abs((one.y + two.y) / 2 - tip.y) >= Math.abs((one.x + two.x) / 2 - tip.x);
    if (isVertical && centreX === null) continue;
    const isFirst = isVertical ? Math.abs(one.x - centreX!) <= Math.abs(two.x - centreX!) : one.y >= two.y;
    const peak = isFirst
      ? dartMouthPeak(tip, one, two, points[(first - 1 + points.length) % points.length])
      : dartMouthPeak(tip, two, one, points[(first + 2) % points.length]);
    if (!peak) continue;
    points.splice(first + 1, 0, peak);
    offsets.splice(first + 1, 0, offsets[first]);
    kinds.splice(first + 1, 0, kinds[first]);
  }
  const sewn = (kind: EdgeKind) => kind === "seam" || kind === "zip";
  const corners = points.map((_, i): CornerStyle => {
    const [before, after] = [kinds[(i - 1 + points.length) % points.length], kinds[i]];
    return (before === "hem" && sewn(after)) || (after === "hem" && sewn(before)) ? "turnedBack" : "mitred";
  });
  return { ...piece, cutLine: removeOffsetLoops(allowanceCutLine(points, offsets, corners, kinds.map((kind) => kind === "hem"))) };
}
