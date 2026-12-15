import type { OutlineSegment, Point } from "@/types/pattern";
import type { FlattenedLoop } from "./flattenPenLoop";
import { shapeMovedTo } from "./shapeMovedTo";

type Shape = { start: Point; outline: OutlineSegment[] };
/** Room (cm) between flattened pieces laid on the sheet, and from the drafted pieces. */
const GAP_CM = 4;

/** Flattened pen regions laid side by side to the right of the sheet's pieces (`sheetRight`, cm), ready to add as free pieces. */
export function layFlattenedPieces(made: FlattenedLoop[], sheetRight: number): Shape[] {
  let x = sheetRight + GAP_CM;
  return made.map((loop) => {
    const shape = shapeMovedTo(loop.shape, { x, y: GAP_CM });
    x = Math.max(...[shape.start, ...shape.outline.map((segment) => segment.to)].map((point) => point.x)) + GAP_CM;
    return shape;
  });
}
