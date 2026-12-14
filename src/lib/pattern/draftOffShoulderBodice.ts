import { FRONT_BUST_LENGTH_CM } from "@/lib/constants";
import type { BodiceBlock, OutlineSegment, PieceDraft, Point } from "@/types/pattern";

/** How far (cm) above the underarm the off-the-shoulder top edge runs straight across, front and back (D-37). */
const ABOVE_UNDERARM = 4;

/**
 * Half an off-the-shoulder bodice (D-37, no drafting source): no neck, shoulder or armhole; the top edge runs straight
 * across from the centre to the side seam a little above the underarm, held up by an elastic band (`topBand`). Placed like
 * `draftBodice` (block neck point level on y = 0), the side and bottom as it draws them. TODO(pattern-maker).
 */
export function draftOffShoulderBodice(block: BodiceBlock, side: "front" | "back", hasWaistSeam = false): PieceDraft {
  const isFront = side === "front";
  const topY = block.armholeDepth - ABOVE_UNDERARM;
  const top: Point = { x: block.chestHalf, y: topY };
  const waist: Point = { x: block.waistHalf, y: block.waistLevel };
  const bottomY = hasWaistSeam ? block.waistLevel : block.length, bottomHalf = hasWaistSeam ? block.waistHalf : block.hemHalf;
  const drop = isFront ? FRONT_BUST_LENGTH_CM : 0;
  const centreBottom: Point = { x: 0, y: bottomY + drop };
  const bottom = hasWaistSeam ? { edge: "waist" } : { edge: "hem", isHem: true };
  const bottomSegment: OutlineSegment = drop > 0
    ? { kind: "cubic", c1: { x: bottomHalf * 0.62, y: bottomY }, c2: { x: bottomHalf * 0.3, y: bottomY + drop }, to: centreBottom, ...bottom }
    : { kind: "line", to: centreBottom, ...bottom };
  const grainX = Math.min(block.waistHalf, bottomHalf) * 0.7;

  return {
    id: side,
    cut: "fold",
    start: { x: 0, y: topY },
    outline: [
      { kind: "line", to: top, edge: "top" },
      { kind: "line", to: waist, edge: "side" },
      ...(hasWaistSeam ? [] : [{ kind: "line" as const, to: { x: block.hemHalf, y: block.length }, edge: "side" }]),
      bottomSegment,
      { kind: "line", to: { x: 0, y: topY }, onFold: true },
    ],
    notches: [{ at: waist, angle: 0, count: 1 }],
    grainline: { from: { x: grainX, y: topY + 3 }, to: { x: grainX, y: bottomY - 3 } },
    labelAt: { x: grainX * 0.5, y: topY + (bottomY - topY) * 0.35 },
    dimensions: [
      { from: { x: 0, y: block.armholeDepth }, to: { x: block.chestHalf, y: block.armholeDepth }, kind: "quarterChest", value: block.chestHalf, offset: 0 },
      { from: { x: 0, y: topY }, to: centreBottom, kind: "length", value: bottomY + drop - topY, offset: -3 },
    ],
  };
}
