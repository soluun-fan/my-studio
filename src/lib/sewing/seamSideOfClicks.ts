import { polylineLength } from "@/lib/pattern/polylineLength";
import type { ClothPieceId } from "@/types/freePiece";
import type { OutlineAt, SeamSide } from "@/types/sewing";
import type { OutlineSegment, Point } from "@/types/pattern";
import { spanPoints } from "./spanPoints";

/**
 * A seam side from the clicks on a piece's outline (the 2D sewing tools, C1). One click (segment sewing): the whole segment,
 * sewn from the end nearer the click, so two edges clicked near their matching ends are sewn end to end. Two clicks (free
 * sewing): the span between them, the shorter way round the outline.
 */
export function seamSideOfClicks(piece: ClothPieceId, shape: { start: Point; outline: readonly OutlineSegment[] }, first: OutlineAt, second?: OutlineAt): SeamSide {
  if (!second) {
    const isFromEnd = first.at >= 0.5;
    return isFromEnd
      ? { piece, from: { segment: first.segment, at: 1 }, to: { segment: first.segment, at: 0 }, isBackwards: true }
      : { piece, from: { segment: first.segment, at: 0 }, to: { segment: first.segment, at: 1 } };
  }
  const forwards: SeamSide = { piece, from: first, to: second };
  const backwards: SeamSide = { piece, from: first, to: second, isBackwards: true };
  const length = (side: SeamSide) => polylineLength(spanPoints(shape.start, shape.outline, side));
  return length(backwards) < length(forwards) ? backwards : forwards;
}
