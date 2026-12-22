import type { GarmentKind, MeasurementKey, PatternPiece, Point } from "@/types/pattern";
import { cubicPoint } from "./cubicPoint";

/** Which measurement a piece's hem sets: dragging the hem down lengthens it. */
const hemSets = (kind: GarmentKind, piece: PatternPiece["id"]): MeasurementKey | null => {
  if (piece === "sleeve" && (kind === "tee" || kind === "jacket")) return "sleeve";
  if (piece === "front" || piece === "back" || piece === "skirtFront" || piece === "skirtBack" || piece === "pantsFront" || piece === "pantsBack") return "length";
  return null;
};

/**
 * Where on a piece (its own cm, y down) a hem handle sits, at the middle of its hem, and the measurement it drives. A handle
 * edits a measurement, as a slider does, so the draft redraws whole; the corner points beside it move freely (`PointMoves`).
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
