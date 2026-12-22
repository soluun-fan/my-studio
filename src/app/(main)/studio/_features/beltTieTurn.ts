import type { BeltTie } from "@/types/style";

/** A knot on the wearer's left sits a little forward of the side (`KNOT_ALONG` 0.32 round from the back, D-71): this far (rad) ahead of it. */
const FORWARD_OF_SIDE = 0.07 * 2 * Math.PI;

/**
 * Where round the waist (rad from the wearer's left towards the front, as `sashKnotPlace` takes it) a sash or cord is knotted
 * (`style.beltTie`, D-87): a little forward of the left or right side, the centre front or the centre back. Null for ends tucked in.
 */
export function beltTieTurn(tie: BeltTie = "left"): number | null {
  if (tie === "tucked") return null;
  return { left: FORWARD_OF_SIDE, right: Math.PI - FORWARD_OF_SIDE, front: Math.PI / 2, back: -Math.PI / 2 }[tie];
}
