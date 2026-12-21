import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { CutHalf } from "@/types/cutPiece";
import type { ClothPieceId } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import { linePolyline } from "./linePolyline";

/**
 * The design's internal lines after a piece is cut (B9) along `used`: that line is gone (it is the halves' edges now), and every
 * other line on the piece goes to the half holding most of it (`ids` in the order of `halves`), in the same frame. Lines on other
 * pieces stay as they are.
 */
export function cutInternalLines(lines: readonly InternalLine[], piece: ClothPieceId, used: InternalLine["id"], halves: readonly CutHalf[], ids: readonly ClothPieceId[]): InternalLine[] {
  const polygons = halves.map(({ start, outline }) => flattenOutline(start, outline).points);
  return lines.flatMap((line) => {
    if (line.id === used) return [];
    if (line.piece !== piece) return [line];
    const points = linePolyline(line);
    const counts = polygons.map((polygon) => points.filter((point) => pointInPolygon(point, polygon)).length);
    const most = counts.indexOf(Math.max(...counts));
    return [{ ...line, piece: ids[most] }];
  });
}
