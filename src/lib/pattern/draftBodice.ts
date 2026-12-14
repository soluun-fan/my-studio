import { FRONT_BUST_LENGTH_CM } from "@/lib/constants";
import type { BodiceBlock, Notch, OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { armholeCurve } from "./armholeCurve";
import { pointAtLength } from "./pointAtLength";
import { sampleCubic } from "./sampleCubic";

/** Half bodice (front or back), placed with the centre fold on x = 0 and the neck point on y = 0. */
export function draftBodice(block: BodiceBlock, side: "front" | "back", isVNeck: boolean): PieceDraft {
  const isFront = side === "front";
  const neckDepth = isFront ? block.frontNeckDepth : block.backNeckDepth;
  const { tip, underarm, c1, c2 } = armholeCurve(block, side);
  const neckPoint: Point = { x: block.neckWidth, y: 0 };
  const centreNeck: Point = { x: 0, y: neckDepth };
  const waist: Point = { x: block.waistHalf, y: block.waistLevel };
  const hem: Point = { x: block.hemHalf, y: block.length };
  // The front's bust room: its hem drops toward centre front, square to the side seam and to the fold.
  const drop = isFront ? FRONT_BUST_LENGTH_CM : 0;
  const centreHem: Point = { x: 0, y: block.length + drop };
  const hemSegment: OutlineSegment = drop > 0
    ? { kind: "cubic", c1: { x: block.hemHalf * 0.62, y: block.length }, c2: { x: block.hemHalf * 0.3, y: block.length + drop }, to: centreHem, isHem: true }
    : { kind: "line", to: centreHem, isHem: true };

  const neckSegment =
    isFront && isVNeck
      ? { kind: "line" as const, to: neckPoint }
      : {
          kind: "cubic" as const,
          c1: { x: block.neckWidth * 0.55, y: neckDepth },
          c2: { x: block.neckWidth * 0.97, y: neckDepth * 0.45 },
          to: neckPoint,
        };

  const armhole = sampleCubic(underarm, c2, c1, tip);
  const armNotch = pointAtLength(armhole, isFront ? 8 : 9);
  const notches: Notch[] = [
    // Sampled from the underarm upward, so flip the angle to match the clockwise outline.
    { at: armNotch.point, angle: armNotch.angle + Math.PI, count: isFront ? 1 : 2 },
    { at: waist, angle: Math.atan2(hem.y - waist.y, hem.x - waist.x), count: 1 },
  ];

  const narrowest = Math.min(block.chestHalf, block.waistHalf, block.hemHalf);
  const grainX = narrowest * 0.74;

  return {
    id: side,
    cut: "fold",
    start: centreNeck,
    outline: [
      neckSegment,
      { kind: "line", to: tip },
      { kind: "cubic", c1, c2, to: underarm },
      { kind: "line", to: waist },
      { kind: "line", to: hem },
      hemSegment,
      { kind: "line", to: centreNeck, onFold: true },
    ],
    notches,
    grainline: { from: { x: grainX, y: block.armholeDepth + 4 }, to: { x: grainX, y: block.length - 8 } },
    labelAt: { x: narrowest * 0.4, y: block.armholeDepth + (block.length - block.armholeDepth) * 0.35 },
    dimensions: [
      { from: { x: 0, y: underarm.y }, to: underarm, kind: "quarterChest", value: block.chestHalf, offset: 0 },
      { from: { x: 0, y: 0 }, to: centreHem, kind: "length", value: block.length + drop, offset: -3 },
      { from: neckPoint, to: tip, kind: "shoulder", value: block.shoulderLength, offset: 1.6 },
    ],
  };
}
