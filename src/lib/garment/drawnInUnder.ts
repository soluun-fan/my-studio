import type { GarmentDesign, GarmentPiece } from "@/types/garment";

/** The garment's cloth is drawn in to this much more (m) than the body under the belt: snug, not squeezing. */
const EASE_M = 0.02;

/** How a garment `girth` (m) round is drawn in under `belt`, tied where the body is `body` (m) round (`GarmentDesign.drawnIn`). A garment already that slim is left as it is. `ease` (m): more for a garment of several plies at the waist. */
export function drawnInUnder({ placement, edges }: GarmentPiece, girth: number, body: number, ease = EASE_M): GarmentDesign["drawnIn"] {
  const ys = edges.flatMap(({ points }) => points.map(({ y }) => y)), height = Math.max(...ys) - Math.min(...ys);
  // The belt's pattern runs from 0 at its lower edge up to −height, laid from `placement.y` up.
  const y = placement.y + height / 2, share = (body + ease) / girth;
  return share < 1 ? { y, height, share } : undefined;
}
