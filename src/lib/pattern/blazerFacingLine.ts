import type { BlazerFront, CubicPart } from "@/types/blazer";
import type { Point } from "@/types/pattern";

/**
 * The facing line (D-68), from the shoulder at the dart's first leg 21 (ALD p.20 shoulder/3, by the 4 cm of `docs/drafting/adaptations.md`)
 * down to A on the hem, 6 from the front edge: a plain curve of ours, square off the shoulder, as the casual jacket's facing.
 * TODO(pattern-maker): its run; the book's facing line is drawn by hand.
 */
export function blazerFacingLine(front: BlazerFront, top: Point): CubicPart {
  const foot = front.hem[0].to, height = foot.y - top.y;
  return { c1: { x: top.x, y: top.y + height / 3 }, c2: { x: foot.x, y: top.y + height / 2 }, to: foot };
}
