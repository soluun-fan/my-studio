import type { Point } from "@/types/pattern";
import type { PantsBlock } from "./calcPantsBlock";

const atY = (from: Point, to: Point, y: number): number => from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y);

/**
 * A flared leg's side seam and inseam (D-79), ALD p.108 ref. 7 (hipster jeans, `docs/drafting/jeans-block.md`): on the straight
 * leg, shape in `kneeIn` at the knee on both seams (6, 7), go straight down `below` from there (8, 9) and add `hem` flare each side
 * at the hem, joining 8 and 9 to the new hem points. `side` lists the side seam's points from the waist down before the new hem,
 * `inseam` the inseam's from the hem up (9 then 7) before the crotch.
 * TODO(pattern-maker): the book draws this on the woven jeans block; our knit leg's knee is halfway from the crotch level to the hem.
 */
export function flaredLeg(flare: NonNullable<PantsBlock["flare"]>, waistSide: Point, hemRight: Point, hemLeft: Point, crotch: Point, kneeY: number) {
  const sideKnee = { x: atY(waistSide, hemRight, kneeY) - flare.kneeIn, y: kneeY };
  const innerKnee = { x: atY(crotch, hemLeft, kneeY) + flare.kneeIn, y: kneeY };
  // Short legs (shorts) keep the straight run inside the leg: at most halfway from the knee to the hem.
  const below = Math.min(kneeY + flare.below, (kneeY + hemRight.y) / 2);
  return {
    side: [sideKnee, { x: sideKnee.x, y: below }],
    hemRight: { x: hemRight.x + flare.hem, y: hemRight.y },
    hemLeft: { x: hemLeft.x - flare.hem, y: hemLeft.y },
    inseam: [{ x: innerKnee.x, y: below }, innerKnee],
  };
}
