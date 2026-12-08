import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { Notch, PatternPiece, Point } from "@/types/pattern";
import { splitAtNotch } from "./splitAtNotch";

/** Polyline (cm) of outline segment `index` of a piece. */
const segment = (piece: PatternPiece, index: number): Point[] => {
  const from = index === 0 ? piece.start : piece.outline[index - 1].to;
  const edge = piece.outline[index];
  return edge.kind === "line" ? [from, edge.to] : sampleCubic(from, edge.c1, edge.c2, edge.to, 48);
};
const mirrored = (points: Point[], side: 1 | -1) => points.map((point) => ({ x: point.x * side, y: point.y }));
/** A seam curve as its part above the notch and its part below (halves when no notch lies on it). */
const atNotch = (curve: Point[], notches: Notch[]): Point[][] => {
  const parts = splitAtNotch(curve, notches);
  const middle = Math.floor(curve.length / 2);
  return parts.length === 2 ? parts : [curve.slice(0, middle + 1), curve.slice(middle)];
};

/**
 * Every edge of the tee's pieces as a named curve (cm, pattern coordinates; full panels, x signed by body side),
 * in the direction seams are matched: neck from the centre to the neck point, shoulder neck point to tip, armhole tip
 * to underarm, side seam underarm to hem, sleeve cap top to underarm, sleeve underarm seam underarm to hem. Armholes and
 * caps come in two parts split at their notches (`…Top` above, `…Low` below), which match up when sewn.
 */
export function teeEdgeCurves(front: PatternPiece, back: PatternPiece, sleeve: PatternPiece): Record<string, Point[]> {
  const curves: Record<string, Point[]> = {};
  for (const piece of [front, back]) {
    for (const side of [1, -1] as const) {
      curves[`${piece.id}.neck${side}`] = mirrored(segment(piece, 0), side);
      curves[`${piece.id}.shoulder${side}`] = mirrored(segment(piece, 1), side);
      const notches = piece.notches.map((notch) => ({ ...notch, at: { x: notch.at.x * side, y: notch.at.y } }));
      [curves[`${piece.id}.armholeTop${side}`], curves[`${piece.id}.armholeLow${side}`]] = atNotch(mirrored(segment(piece, 2), side), notches);
      curves[`${piece.id}.side${side}`] = mirrored([...segment(piece, 3), ...segment(piece, 4).slice(1)], side);
    }
    const hem = segment(piece, 5);
    curves[`${piece.id}.hem`] = [...hem, ...mirrored(hem, -1).reverse().slice(1)];
  }
  [curves["sleeve.capBackTop"], curves["sleeve.capBackLow"]] = atNotch(segment(sleeve, 0).reverse(), sleeve.notches);
  [curves["sleeve.capFrontTop"], curves["sleeve.capFrontLow"]] = atNotch(segment(sleeve, 1), sleeve.notches);
  curves["sleeve.underFront"] = segment(sleeve, 2);
  curves["sleeve.hem"] = segment(sleeve, 3);
  curves["sleeve.underBack"] = segment(sleeve, 4).reverse();
  return curves;
}
