import type { PatternPiece } from "@/types/pattern";
import { GRAPHIC } from "./graphicSettings";

/** Where a new graphic goes on a piece (F4): its middle at the middle of the piece's outline box, at most half the piece wide. */
export function firstGraphicPlace(piece: Pick<PatternPiece, "start" | "outline">, aspect: number) {
  const corners = [piece.start, ...piece.outline.map(({ to }) => to)];
  const xs = corners.map(({ x }) => x), ys = corners.map(({ y }) => y);
  const across = Math.max(...xs) - Math.min(...xs), down = Math.max(...ys) - Math.min(...ys);
  const width = Math.max(GRAPHIC.smallestCm, Math.min(GRAPHIC.firstWidthCm, across / 2, down / 2 / aspect));
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, width, aspect, angle: 0 };
}
