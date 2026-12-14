import type { GarmentKind, MeasurementKey, PatternPiece, Point } from "@/types/pattern";
import { cubicPoint } from "./cubicPoint";

/** Which measurement a piece's hem sets: dragging the hem down lengthens it. */
const hemSets = (kind: GarmentKind, piece: PatternPiece["id"]): MeasurementKey | null => {
  if (piece === "sleeve" && kind === "tee") return "sleeve";
  if (piece === "front" || piece === "back" || piece === "skirtFront" || piece === "skirtBack" || piece === "pantsFront" || piece === "pantsBack") return "length";
  return null;
};

/**
 * Where on a piece (its own cm, y down) a hem handle sits, at the middle of its hem, and the measurement it drives. The pattern
 * stays drafted from measurements: a handle edits a measurement, as a slider does, so the draft redraws whole (CLO lets any
 * point move freely; Uran keeps its drafting rules, docs/research/clo3d.md "Where we deliberately differ").
 */
export function hemHandle(piece: PatternPiece, kind: GarmentKind): { at: Point; key: MeasurementKey } | null {
  const key = hemSets(kind, piece.id);
  if (!key) return null;
  let from = piece.start;
  for (const segment of piece.outline) {
    if (segment.isHem) {
      const at = segment.kind === "cubic" ? cubicPoint(from, segment.c1, segment.c2, segment.to, 0.5) : { x: (from.x + segment.to.x) / 2, y: (from.y + segment.to.y) / 2 };
      return { at, key };
    }
    from = segment.to;
  }
  return null;
}
