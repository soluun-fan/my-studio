import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** Beyond the belt the cloth goes back to its full width over this height (m). Over less (3 to 10 cm) a deel's two fronts, gathered together, folded through each other. */
const EASE_OUT_M = 0.2;

/**
 * How much of its width a trunk piece keeps at `point` (its pattern, m) under a belt tied over the garment (`GarmentDesign.drawnIn`): the
 * cloth behind the belt is drawn in evenly to the belt's own length, as the hands even out the gathers when tying it, so no fold is left
 * sticking out for the belt to cut through. 1 away from the belt, and on every other piece.
 */
export function drawnInShare({ drawnIn }: GarmentDesign, { placement }: GarmentPiece, point: Point): number {
  if (!drawnIn || placement.round !== "trunk") return 1;
  const away = Math.abs(placement.y - (point.y - placement.at.y) - drawnIn.y) - drawnIn.height / 2;
  const t = Math.min(1, Math.max(0, away / EASE_OUT_M));
  return drawnIn.share + (1 - drawnIn.share) * t * t * (3 - 2 * t);
}
