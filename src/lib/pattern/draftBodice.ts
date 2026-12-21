import { FRONT_BUST_LENGTH_CM } from "@/lib/constants";
import type { BodiceBlock, Neckline, Notch, OutlineSegment, PieceDraft, Point, StyleOptions } from "@/types/pattern";
import { armholeCurve } from "./armholeCurve";
import { bodiceHem } from "./bodiceHem";
import { draftNeckSegments } from "./draftNeckSegments";
import { pointAtLength } from "./pointAtLength";
import { sampleCubic } from "./sampleCubic";

/**
 * Half bodice (front or back), placed with the centre fold on x = 0 and the block's neck point on y = 0, its segments tagged
 * with the garment edges they belong to. `hasWaistSeam`: it stops at the waist, where a skirt is sewn on (a dress, D-39);
 * otherwise it runs on to the hem, level or in a tee's hem style (`hemStyle`: shirttail, high-low, side slits; `bodiceHem`).
 */
export function draftBodice(
  block: BodiceBlock, side: "front" | "back", neckline: Neckline, hasWaistSeam = false, hemStyle: Pick<StyleOptions, "hem" | "hasSideSlits"> = {},
): PieceDraft {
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
  const levelHem: OutlineSegment = drop > 0
    ? { kind: "cubic", c1: { x: bottomHalf * 0.62, y: bottomY }, c2: { x: bottomHalf * 0.3, y: bottomY + drop }, to: centreHem, ...bottom }
    : { kind: "line", to: centreHem, ...bottom };
  // A level, closed hem is drawn as it always was, so drapes without a hem style stay identical.
  const isStyled = !hasWaistSeam && ((hemStyle.hem ?? "straight") !== "straight" || Boolean(hemStyle.hasSideSlits));
  const styled = isStyled ? bodiceHem(block, isFront, drop, hemStyle.hem ?? "straight", Boolean(hemStyle.hasSideSlits)) : null;
  const lowerSide: OutlineSegment[] = hasWaistSeam ? [] : styled?.side ?? [{ kind: "line", to: hem, edge: "side" }];
  const hemSegment = styled?.hem ?? levelHem, centreY = styled?.centreY ?? bottomY + drop;

  const armhole = sampleCubic(underarm, c2, c1, tip);
  const armNotch = pointAtLength(armhole, isFront ? 8 : 9);
  const notches: Notch[] = [
    // Sampled from the underarm upward, so flip the angle to match the clockwise outline.
    { at: armNotch.point, angle: armNotch.angle + Math.PI, count: isFront ? 1 : 2 },
    { at: waist, angle: Math.atan2(hem.y - waist.y, hem.x - waist.x), count: 1 },
  ];

  const narrowest = Math.min(block.chestHalf, block.waistHalf, bottomHalf);
  // Above the hem's highest point (a shirttail's side, a high-low front's centre).
  const grainEnd = (styled ? Math.min(styled.side.at(-1)!.to.y, centreY) : bottomY) - 3;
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
      ...lowerSide,
      hemSegment,
      { kind: "line", to: centreNeck, onFold: true },
    ],
    notches,
    grainline: { from: { x: grainX, y: Math.min(block.armholeDepth + 4, grainEnd - 3) }, to: { x: grainX, y: grainEnd } },
    labelAt: { x: narrowest * 0.4, y: block.armholeDepth * 0.7 + (bottomY - block.armholeDepth) * 0.3 },
    dimensions: [
      { from: { x: 0, y: underarm.y }, to: underarm, kind: "quarterChest", value: block.chestHalf, offset: 0 },
      { from: { x: 0, y: 0 }, to: { x: 0, y: centreY }, kind: "length", value: centreY, offset: -3 },
      { from: neckPoint, to: tip, kind: "shoulder", value: Math.hypot(tip.x - neckPoint.x, tip.y - neckPoint.y), offset: 1.6 },
    ],
  };
}
