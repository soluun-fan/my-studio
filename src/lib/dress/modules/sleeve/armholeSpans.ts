import { segmentLength } from "@/lib/dress/geometry/segmentLength";
import type { DressPiece } from "@/types/dressPattern";

/** ALD p.24: lengths on the finished armhole, from shoulder to pitch and pitch to underarm. */
export function armholeSpans(piece: DressPiece) {
  let from = piece.start;
  const spans: number[] = [];
  for (const segment of piece.outline) {
    if (segment.edgeId === `${piece.id}.armhole`) spans.push(segmentLength(from, segment));
    from = segment.to;
  }
  const ordered = piece.id === "bodice_front" ? spans.reverse() : spans;
  return { upper: ordered[0], lower: ordered.slice(1).reduce((sum, value) => sum + value, 0) };
}
