import type { GarmentSpec } from "@/types/pattern";
import type { VestShape } from "@/types/vest";
import { calcJacketBlock } from "./calcJacketBlock";

/**
 * The хантааз's own lines on the flat jacket block (ALD p.142, D-98), worn over a top with no sleeves and no collar. Measured off
 * the owner's 11–12 year paper pattern and the pink brocade photo (2026-12-22), as shares of the block:
 * - the энгэр runs from the centre front neck across to a corner 13 right of centre and 12 below the neck point (owner,
 *   2026-12-23, D-99: where the knot button holds it; at most 0.85 of the way to the front armscye on a small size),
 * - then hollows down to the wearer's right side seam 8 below the underarm,
 * - the hem rises 1.5 at the side seams,
 * - the knot button sits just inside the corner, two small buttons on the side below the flap's end.
 * VERIFY(pattern-maker): every number here; the block's own points are the book's.
 */
const CORNER_ACROSS_CM = 13;
const CORNER_BELOW_NECK_POINT_CM = 12;
const CORNER_MOST_SHARE = 0.85;
const CORNER_BELOW_NECK_CM = 2;
const SIDE_OPEN_BELOW_UNDERARM_CM = 8;
const HEM_RISE_CM = 1.5;
const BUTTON_IN_CM = 1.5;

export function vestShape(spec: GarmentSpec): VestShape {
  // No rib, and the jacket fitting unless asked for the roomier one: a vest is cut from the block, not a bomber.
  const block = calcJacketBlock({ ...spec, style: { ...spec.style, hasCuffs: false } });
  const sideOpenY = block.p8.y + SIDE_OPEN_BELOW_UNDERARM_CM;
  const corner = { x: -Math.min(CORNER_ACROSS_CM, CORNER_MOST_SHARE * block.p17.x), y: Math.max(CORNER_BELOW_NECK_POINT_CM, block.p16.y + CORNER_BELOW_NECK_CM) };
  const sideX = -block.p8.x + BUTTON_IN_CM, hemSide = block.length - HEM_RISE_CM;
  const buttons = [
    { x: corner.x + BUTTON_IN_CM, y: corner.y + BUTTON_IN_CM },
    { x: sideX, y: sideOpenY + 2 },
    { x: sideX, y: sideOpenY + 2 + (hemSide - sideOpenY - 2) * 0.55 },
  ];
  return { block, sideOpenY, corner, hemRise: HEM_RISE_CM, buttons };
}
