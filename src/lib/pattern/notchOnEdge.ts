import type { Notch, PieceDraft } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";

/** A notch where the piece's `edge` first crosses the level `y` (cm), turned along the edge as it runs there. */
export function notchOnEdge(piece: PieceDraft, edge: string, y: number, count: 1 | 2): Notch {
  const { points, segmentOf } = flattenOutline(piece.start, piece.outline);
  for (let i = 0; i + 1 < points.length; i++) {
    if (piece.outline[segmentOf[i]]?.edge !== edge) continue;
    const [from, to] = [points[i], points[i + 1]];
    if ((from.y - y) * (to.y - y) > 0 || from.y === to.y) continue;
    const t = (y - from.y) / (to.y - from.y);
    return { at: { x: from.x + (to.x - from.x) * t, y }, angle: Math.atan2(to.y - from.y, to.x - from.x), count };
  }
  return { at: piece.start, angle: 0, count };
}
