import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { PatternPiece, Point } from "@/types/pattern";

/** Polyline (cm) of outline segment `index` of a piece. */
const segment = (piece: PatternPiece, index: number): Point[] => {
  const from = index === 0 ? piece.start : piece.outline[index - 1].to;
  const edge = piece.outline[index];
  return edge.kind === "line" ? [from, edge.to] : sampleCubic(from, edge.c1, edge.c2, edge.to, 48);
};
const mirrored = (points: Point[], side: 1 | -1) => points.map((point) => ({ x: point.x * side, y: point.y }));

/**
 * Every edge of the tee's pieces as a named curve (cm, pattern coordinates; full panels, x signed by body side),
 * in the direction seams are matched: neck from the centre to the neck point, shoulder neck point to tip, armhole tip
 * to underarm, side seam underarm to hem, sleeve cap top to underarm, sleeve underarm seam underarm to hem.
 */
export function teeEdgeCurves(front: PatternPiece, back: PatternPiece, sleeve: PatternPiece): Record<string, Point[]> {
  const curves: Record<string, Point[]> = {};
  for (const piece of [front, back]) {
    for (const side of [1, -1] as const) {
      curves[`${piece.id}.neck${side}`] = mirrored(segment(piece, 0), side);
      curves[`${piece.id}.shoulder${side}`] = mirrored(segment(piece, 1), side);
      curves[`${piece.id}.armhole${side}`] = mirrored(segment(piece, 2), side);
      curves[`${piece.id}.side${side}`] = mirrored([...segment(piece, 3), ...segment(piece, 4).slice(1)], side);
    }
    const hem = segment(piece, 5);
    curves[`${piece.id}.hem`] = [...hem, ...mirrored(hem, -1).reverse().slice(1)];
  }
  curves["sleeve.capBack"] = segment(sleeve, 0).reverse();
  curves["sleeve.capFront"] = segment(sleeve, 1);
  curves["sleeve.underFront"] = segment(sleeve, 2);
  curves["sleeve.hem"] = segment(sleeve, 3);
  curves["sleeve.underBack"] = segment(sleeve, 4).reverse();
  return curves;
}
