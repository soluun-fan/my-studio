import { EXPLODE } from "@/lib/constants";
import type { GarmentPiece } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** How far (m) before or behind the body's middle pieces lie, so that they unfold clear of it. */
const BEFORE_BODY = 0.15;
/** Pattern lines float this far (m) off the cloth. */
const LINE_LIFT = 0.002;

type Laid = { offset: [number, number, number]; place: (point: Point, isLine?: boolean) => [number, number, number] };

/**
 * Where a piece goes when the garment is taken apart: laid flat as it was cut, facing the viewer, beside the part of the body
 * it belongs to. `place` gives a pattern point's spot (world m) before the piece has moved off by `offset`.
 */
export function laidFlat({ placement: { round, turn, at, y }, edges }: GarmentPiece, shoulderY: number): Laid {
  const xs = edges.flatMap((edge) => edge.points.map((point) => point.x));
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2, width = Math.max(...xs) - Math.min(...xs);
  const flat = (x: number, topY: number, z: number, offset: Laid["offset"]): Laid => ({
    offset, place: (point, isLine) => [x + point.x, topY - point.y, z + (isLine ? Math.sign(z) * LINE_LIFT : 0)],
  });
  if (round === "ring") return flat(-middle, y, BEFORE_BODY, [0, EXPLODE.collarLift, 0]);
  if (round === "trunk") {
    const isBehind = Math.abs(turn) > Math.PI / 2;
    return flat(-at.x, y + at.y, isBehind ? -BEFORE_BODY : BEFORE_BODY, [0, 0, isBehind ? -EXPLODE.back : EXPLODE.front]);
  }
  const side = round === "armLeft" ? 1 : -1;
  return flat(side * (EXPLODE.sleeveIn + width / 2) - middle, shoulderY, BEFORE_BODY, [side * EXPLODE.sleeveLateral, 0, 0]);
}
