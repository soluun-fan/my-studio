import { polylineLength } from "@/lib/pattern/polylineLength";
import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import type { FoldTaper, GarmentPiece } from "@/types/garment";
import type { Point } from "@/types/pattern";
import { markSegments } from "./markSegments";

type ConstructionLine = { name: string; points: Point[]; angle?: number; rigidity?: number; strength?: number; taper?: FoldTaper };

/** A sewn dart's pressed intake has a crease, but its two legs remain separate material points. */
const DART_RIGIDITY = 0.002;

/** Samples internal lines at matching arc fractions, preserving all the material between dart legs. */
export function constructionLines(piece: GarmentPiece, spacing: number): ConstructionLine[] {
  const lines: ConstructionLine[] = [];
  for (const dart of piece.darts ?? []) {
    const count = Math.max(2, Math.ceil(Math.max(polylineLength(dart.a), polylineLength(dart.b)) / spacing));
    const a = resamplePolyline(dart.a, count), b = resamplePolyline(dart.b, count);
    lines.push({ name: `dart:${dart.name}:a`, points: a }, { name: `dart:${dart.name}:b`, points: b });
    lines.push({
      name: `dart:${dart.name}:fold`,
      points: a.map((point, k) => ({ x: (point.x + b[k].x) / 2, y: (point.y + b[k].y) / 2 })),
      angle: dart.angle,
      rigidity: DART_RIGIDITY,
    });
  }
  for (const fold of piece.folds ?? []) {
    lines.push({
      name: `fold:${fold.name}`,
      points: resamplePolyline(fold.points, Math.max(1, Math.ceil(polylineLength(fold.points) / spacing))),
      angle: fold.angle,
      rigidity: fold.rigidity,
      strength: fold.strength,
      taper: fold.taper,
    });
  }
  // Where another piece is fastened (a button): sampled like an outline edge of the same length, so the edges sewn to it match.
  for (const mark of piece.marks ?? []) lines.push({ name: `mark:${mark.name}`, points: resamplePolyline(mark.points, markSegments(mark.points, spacing)) });
  return lines;
}
