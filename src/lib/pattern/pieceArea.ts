import type { PatternPiece } from "@/types/pattern";
import type { Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";

const shoelace = (points: Point[]) =>
  Math.abs(points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0)) / 2;

/**
 * A piece's area (cm², plan B11) as it is drawn: inside its seam line (`seam`) and inside its cut line (`cut`, with the
 * allowances), and as cut from the cloth (`cloth`: the cut area doubled for a half on the fold, times two for a pair, times `copies` for a part cut oftener).
 */
export function pieceArea(piece: PatternPiece): { seam: number; cut: number; cloth: number } {
  const seam = shoelace(flattenOutline(piece.start, piece.outline).points);
  const cut = shoelace(piece.cutPoints);
  return { seam, cut, cloth: (piece.copies ?? (piece.cut === "single" ? 1 : 2)) * cut };
}
