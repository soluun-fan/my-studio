import { FRONT_BUST_LENGTH_CM } from "@/lib/constants";
import type { BodiceBlock, Neckline, Notch, OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { armholeCurve } from "./armholeCurve";
import { draftNeckSegments } from "./draftNeckSegments";
import { pointAtLength } from "./pointAtLength";
import { sampleCubic } from "./sampleCubic";

/**
 * Half bodice (front or back), placed with the centre fold on x = 0 and the block's neck point on y = 0, its segments tagged
 * with the garment edges they belong to. `hasWaistSeam`: it stops at the waist, where a skirt is sewn on (a dress, D-39);
 * otherwise it runs on to the hem.
 */
export function draftBodice(block: BodiceBlock, side: "front" | "back", neckline: Neckline, hasWaistSeam = false): PieceDraft {
  const isFront = side === "front";
  const neckDepth = isFront ? block.frontNeckDepth : block.backNeckDepth;
  const { tip, underarm, c1, c2 } = armholeCurve(block, side);
  const { neckPoint, segments: neckSegments } = draftNeckSegments(block, side, neckline);
  const centreNeck: Point = { x: 0, y: neckDepth };
  const waist: Point = { x: block.waistHalf, y: block.waistLevel };
  const bottomY = hasWaistSeam ? block.waistLevel : block.length, bottomHalf = hasWaistSeam ? block.waistHalf : block.hemHalf;
  const hem: Point = { x: block.hemHalf, y: block.length };
  // The front's bust room: its hem (or waist seam) drops toward centre front, square to the side seam and to the fold.
  const drop = isFront ? FRONT_BUST_LENGTH_CM : 0;
  const centreHem: Point = { x: 0, y: bottomY + drop };
  const bottom = hasWaistSeam ? { edge: "waist" } : { edge: "hem", isHem: true };
  const hemSegment: OutlineSegment = drop > 0
    ? { kind: "cubic", c1: { x: bottomHalf * 0.62, y: bottomY }, c2: { x: bottomHalf * 0.3, y: bottomY + drop }, to: centreHem, ...bottom }
    : { kind: "line", to: centreHem, ...bottom };

  const armhole = sampleCubic(underarm, c2, c1, tip);
  const armNotch = pointAtLength(armhole, isFront ? 8 : 9);
  const notches: Notch[] = [
    // Sampled from the underarm upward, so flip the angle to match the clockwise outline.
    { at: armNotch.point, angle: armNotch.angle + Math.PI, count: isFront ? 1 : 2 },
    { at: waist, angle: Math.atan2(hem.y - waist.y, hem.x - waist.x), count: 1 },
  ];

  const narrowest = Math.min(block.chestHalf, block.waistHalf, bottomHalf);
  const grainX = narrowest * 0.74;

  return {
    id: side,
    cut: "fold",
    start: centreNeck,
    outline: [
      ...neckSegments,
      { kind: "line", to: tip, edge: "shoulder" },
      { kind: "cubic", c1, c2, to: underarm, edge: "armhole" },
      { kind: "line", to: waist, edge: "side" },
      ...(hasWaistSeam ? [] : [{ kind: "line" as const, to: hem, edge: "side" }]),
      hemSegment,
      { kind: "line", to: centreNeck, onFold: true },
    ],
    notches,
    grainline: { from: { x: grainX, y: Math.min(block.armholeDepth + 4, bottomY - 6) }, to: { x: grainX, y: bottomY - 3 } },
    labelAt: { x: narrowest * 0.4, y: block.armholeDepth * 0.7 + (bottomY - block.armholeDepth) * 0.3 },
    dimensions: [
      { from: { x: 0, y: underarm.y }, to: underarm, kind: "quarterChest", value: block.chestHalf, offset: 0 },
      { from: { x: 0, y: 0 }, to: centreHem, kind: "length", value: bottomY + drop, offset: -3 },
      { from: neckPoint, to: tip, kind: "shoulder", value: Math.hypot(tip.x - neckPoint.x, tip.y - neckPoint.y), offset: 1.6 },
    ],
  };
}
