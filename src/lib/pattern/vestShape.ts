import type { GarmentSpec } from "@/types/pattern";
import type { VestShape } from "@/types/vest";
import { calcJacketBlock } from "./calcJacketBlock";

/**
 * The хантааз's own lines on the flat jacket block (ALD p.142, D-75), worn over a top with no sleeves and no collar. Measured off
 * the owner's 11–12 year paper pattern and the pink brocade photo (2026-12-22), as shares of the block:
 * - the энгэр runs from the centre front neck across to a corner 0.62 of the way to the front armscye, 1.5 below the neck,
 * - then hollows down to the wearer's right side seam 8 below the underarm,
 * - the hem rises 1.5 at the side seams,
 * - the knot button sits just inside the corner, two small buttons on the side below the flap's end.
 * VERIFY(pattern-maker): every number here; the block's own points are the book's.
 */
const CORNER_SHARE = 0.62;
const CORNER_DROP_CM = 1.5;
const SIDE_OPEN_BELOW_UNDERARM_CM = 8;
const HEM_RISE_CM = 1.5;
const BUTTON_IN_CM = 1.5;

export function vestShape(spec: GarmentSpec): VestShape {
  // No rib, and the jacket fitting unless asked for the roomier one: a vest is cut from the block, not a bomber.
  const block = calcJacketBlock({ ...spec, style: { ...spec.style, hasCuffs: false } });
  const sideOpenY = block.p8.y + SIDE_OPEN_BELOW_UNDERARM_CM;
  const corner = { x: -CORNER_SHARE * block.p17.x, y: block.p16.y + CORNER_DROP_CM };
  const sideX = -block.p8.x + BUTTON_IN_CM, hemSide = block.length - HEM_RISE_CM;
  const buttons = [
    { x: corner.x + BUTTON_IN_CM, y: corner.y + BUTTON_IN_CM },
    { x: sideX, y: sideOpenY + 2 },
    { x: sideX, y: sideOpenY + 2 + (hemSide - sideOpenY - 2) * 0.55 },
  ];
  return { block, sideOpenY, corner, hemRise: HEM_RISE_CM, buttons };
}
