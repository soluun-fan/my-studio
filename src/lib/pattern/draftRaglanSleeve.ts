import { CAP_HEIGHT_RATIO } from "@/lib/constants";
import type { BodiceBlock, GarmentSpec, OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { isCuffed } from "./isCuffed";
import { plainSleeveTaper } from "./plainSleeveTaper";
import { RAGLAN } from "./raglan";
import { polylineLength } from "./polylineLength";
import { RIB_CUFF } from "./ribCuff";
import { sampleCubic } from "./sampleCubic";
import { sleeveCapHalf } from "./sleeveCapHalf";
import { splitCubicFromEnd } from "./splitCubicFromEnd";

type Side = "front" | "back";
/** What the sleeve meets on each bodice: the neckline it was given and the raglan seam's length (cm). */
export type RaglanSeams = Record<Side, { neck: number; raglan: number }>;

/** One side's raglan edge: a set-in cap's lower part, below its notch, then straight up to the neck edge's end. */
function raglanSide(width: number, capHeight: number, top: number, side: Side, neckEnd: Point) {
  const cap = sleeveCapHalf(width, capHeight, side), at = (p: Point) => ({ x: p.x, y: p.y + top });
  const [, lower] = splitCubicFromEnd(at(cap.top), at(cap.highControl), at(cap.lowControl), at(cap.underarm), RAGLAN.notch[side]);
  const notch = lower.from, curve = polylineLength(sampleCubic(notch, lower.handles![0], lower.handles![1], lower.to, 32));
  return { notch, lower, length: Math.hypot(notch.x - neckEnd.x, notch.y - neckEnd.y) + curve };
}

/** The half-width whose raglan edge is `target` cm long (longer as it widens: bisection). */
function fitRaglan(target: number, capHeight: number, top: number, side: Side, neckEnd: Point): number {
  let low = 1, high = 60;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (raglanSide(mid, capHeight, top, side, neckEnd).length < target) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/**
 * A raglan sleeve (E1), neck edge on y = 0 and its overarm on x = 0: the set-in cap's shape below its notches, carried
 * straight up to a neck edge as long as the neckline the bodices gave it, each side as long as the raglan seam it is sewn to
 * (plus `RAGLAN.ease`). The shoulder tip lies a shoulder's length down the overarm; from there the sleeve is as long as a set-in one.
 */
export function draftRaglanSleeve(block: BodiceBlock, spec: GarmentSpec, seams: RaglanSeams): PieceDraft {
  const { measurements, style } = spec;
  const top = block.shoulderLength, capHeight = CAP_HEIGHT_RATIO[style.fit] * (block.armholeDepth - block.shoulderDrop);
  const neckBack: Point = { x: -seams.back.neck, y: 0 }, neckFront: Point = { x: seams.front.neck, y: 0 };
  const sideOf = (side: Side, neckEnd: Point) => {
    const width = fitRaglan(seams[side].raglan + RAGLAN.ease / 2, capHeight, top, side, neckEnd);
    return { width, ...raglanSide(width, capHeight, top, side, neckEnd) };
  };
  const front = sideOf("front", neckFront), back = sideOf("back", neckBack);
  const cuff = isCuffed(spec) ? RIB_CUFF.finished : 0;
  const length = Math.max(capHeight + (cuff ? RIB_CUFF.minUnderarm : 5), measurements.sleeve - block.dropShoulder - cuff);
  const taper = plainSleeveTaper(length), hemY = top + length;
  const frontHem: Point = { x: front.width * taper, y: hemY }, backHem: Point = { x: -back.width * taper, y: hemY };
  const [fh, bh] = [front.lower.handles!, back.lower.handles!];
  const outline: OutlineSegment[] = [
    { kind: "cubic", c1: bh[1], c2: bh[0], to: back.notch },
    { kind: "line", to: neckBack },
    { kind: "line", to: neckFront, edge: "neck" },
    { kind: "line", to: front.notch },
    { kind: "cubic", c1: fh[0], c2: fh[1], to: front.lower.to },
    { kind: "line", to: frontHem },
    { kind: "line", to: backHem, isHem: cuff === 0 },
    { kind: "line", to: back.lower.to },
  ];
  const underarmY = top + capHeight;
  return {
    id: "sleeve", cut: "pair", start: back.lower.to, outline,
    notches: [{ at: front.notch, angle: 0, count: 1 }, { at: back.notch, angle: Math.PI, count: 2 }, { at: { x: 0, y: 0 }, angle: 0, count: 1 }],
    grainline: { from: { x: 0, y: underarmY + 1.5 }, to: { x: 0, y: Math.max(underarmY + 4, hemY - 3.5) } },
    labelAt: { x: -back.width * 0.2, y: underarmY + Math.min(6, (hemY - underarmY) * 0.45) },
    dimensions: [
      { from: back.lower.to, to: front.lower.to, kind: "bicep", value: front.width + back.width, offset: 0 },
      { from: { x: front.width, y: top }, to: { x: front.width, y: hemY }, kind: "length", value: length, offset: 2.5 },
    ],
  };
}
