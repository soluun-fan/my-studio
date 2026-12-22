import type { DeelPatternPiece } from "@/types/deelPattern";
import type { GuideMark, PieceGuide } from "@/types/pattern";

const MARKS: Readonly<Record<string, GuideMark>> = { backNeck: "backNeck", innerNeck: "innerNeck", enger: "enger" };

/**
 * A deel piece's extra lines (mm) as guides on the studio's piece (cm): the back neck and the inner front's neck, cut on one layer
 * each of the cloth folded in four, and the энгэр marked (`deelBodyPiece`). The collar's shoulder notch is a notch, not a guide.
 */
export function deelLineGuides(piece: DeelPatternPiece): PieceGuide[] {
  return piece.lines.flatMap(({ label, points }) => {
    const mark = MARKS[label];
    if (!mark) return [];
    return points.slice(1).map((to, k) => ({ from: { x: points[k].x / 10, y: points[k].y / 10 }, to: { x: to.x / 10, y: to.y / 10 }, mark }));
  });
}
