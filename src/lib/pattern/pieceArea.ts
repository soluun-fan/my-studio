import type { PatternPiece } from "@/types/pattern";
import type { Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { foldLinesOf } from "./foldLinesOf";
import { pieceCount } from "./pieceCount";

const shoelace = (points: Point[]) =>
  Math.abs(points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0)) / 2;

/**
 * A piece's area (cm², plan B11) as it is drawn: inside its seam line (`seam`) and inside its cut line (`cut`, with the
 * allowances), and as cut from the cloth (`cloth`: the cut area opened over each fold (a half twice, the deel's quarter four times), times two for a pair, times `copies` for a part cut oftener).
 */
export function pieceArea(piece: PatternPiece): { seam: number; cut: number; cloth: number } {
  const seam = shoelace(flattenOutline(piece.start, piece.outline).points);
  const cut = shoelace(piece.cutPoints);
  return { seam, cut, cloth: pieceCount(piece) * (piece.cut === "fold" ? 2 ** Math.max(1, foldLinesOf(piece).length) : 1) * cut };
}
