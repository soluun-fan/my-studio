import { CAP_EASE, CAP_HEIGHT_RATIO } from "@/lib/constants";
import type { BodiceBlock, GarmentSpec, PieceDraft, Point } from "@/types/pattern";
import { armholeLength } from "./armholeLength";
import { fitSleeveCap } from "./fitSleeveCap";
import { pointAtLength } from "./pointAtLength";
import { PUFF_SLEEVE } from "./puffSleeve";
import { sampleCubic } from "./sampleCubic";
import { sleeveCapHalf } from "./sleeveCapHalf";
import { sleeveStyleOf } from "./sleeveStyleOf";

/** A dropped shoulder's cap is at most this share of the armhole's height: nearly flat, the shoulder seam lies on the arm. */
const DROPPED_CAP_RATIO = 0.36;
/** A bell sleeve's hem: each half this many times the bicep's, with no taper, so it flares from the underarm down. */
const BELL_FLARE = 1.5;

/**
 * Sleeve with the cap top at (0, 0). Cap halves are sized to the front and back armhole lengths (a puff's to more, for
 * gathers); the hem tapers from the bicep (a bell's flares). Always five edges in the same order, so 3D sews every style alike.
 */
export function draftSleeve(block: BodiceBlock, spec: GarmentSpec): PieceDraft {
  const { measurements, style } = spec, sleeveStyle = sleeveStyleOf(spec);
  const capRatio = sleeveStyle === "dropShoulder" ? Math.min(CAP_HEIGHT_RATIO[style.fit], DROPPED_CAP_RATIO) : CAP_HEIGHT_RATIO[style.fit];
  const isPuff = sleeveStyle === "puff";
  const capHeight = capRatio * (block.armholeDepth - block.shoulderDrop) + (isPuff ? PUFF_SLEEVE.lift : 0);
  const halfEase = (CAP_EASE[style.fit] + (isPuff ? PUFF_SLEEVE.gather : 0)) / 2;
  const frontWidth = fitSleeveCap(armholeLength(block, "front") + halfEase, capHeight, "front");
  const backWidth = fitSleeveCap(armholeLength(block, "back") + halfEase, capHeight, "back");
  const front = sleeveCapHalf(frontWidth, capHeight, "front");
  const back = sleeveCapHalf(backWidth, capHeight, "back");

  const length = Math.max(capHeight + 5, measurements.sleeve - block.dropShoulder);
  const taper = sleeveStyle === "bell" ? BELL_FLARE : length <= 30 ? 0.88 : Math.max(0.5, 0.88 - (length - 30) * 0.012);
  const frontHem: Point = { x: frontWidth * taper, y: length };
  const backHem: Point = { x: -backWidth * taper, y: length };

  const backNotch = pointAtLength(sampleCubic(back.underarm, back.lowControl, back.highControl, back.top), 9);
  const frontNotch = pointAtLength(sampleCubic(front.underarm, front.lowControl, front.highControl, front.top), 8);
  const sideX = Math.max(frontWidth, frontHem.x);

  return {
    id: "sleeve",
    cut: "pair",
    start: back.underarm,
    outline: [
      { kind: "cubic", c1: back.lowControl, c2: back.highControl, to: back.top },
      { kind: "cubic", c1: front.highControl, c2: front.lowControl, to: front.underarm },
      { kind: "line", to: frontHem },
      { kind: "line", to: backHem, isHem: true },
      { kind: "line", to: back.underarm },
    ],
    notches: [
      { at: backNotch.point, angle: backNotch.angle, count: 2 },
      { at: frontNotch.point, angle: frontNotch.angle + Math.PI, count: 1 },
      { at: back.top, angle: 0, count: 1 },
    ],
    grainline: {
      from: { x: frontHem.x * 0.55, y: capHeight + 1.5 },
      to: { x: frontHem.x * 0.55, y: Math.max(capHeight + 4, length - 3.5) },
    },
    labelAt: { x: -backWidth * 0.2, y: capHeight + Math.min(6, (length - capHeight) * 0.45) },
    dimensions: [
      { from: back.underarm, to: front.underarm, kind: "bicep", value: frontWidth + backWidth, offset: 0 },
      { from: { x: sideX, y: 0 }, to: { x: sideX, y: length }, kind: "length", value: length, offset: 2.5 },
      { from: { x: -backWidth, y: 0 }, to: back.underarm, kind: "cap", value: capHeight, offset: -2.5 },
    ],
  };
}
