import type { JacketBlock } from "@/types/jacket";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { pointAtLength } from "./pointAtLength";
import { smoothSegments } from "./smoothSegments";

/** A neck curve's handles between the centre and the neck point, as the tee's crew (`draftNeckSegments`). */
const NECK_CURVE = [0.55, 0.97, 0.45];

/**
 * Half a jacket's back or front (ALD p.142 flat overgarment block; the two are one piece except neck, shoulder and armscye),
 * centre line on x = 0. `notchAt`: the pitch point's distance (cm) up the armscye from the underarm (8), as on the sleeve head. `hasRib`: its hem is a seam to a rib band.
 * VERIFY: the book draws the neck and armscye curves by hand; their handles here are ours, the points they pass are the book's.
 */
export function draftJacketBody(block: JacketBlock, side: "back" | "front", notchAt: number, hasRib = false): PieceDraft {
  const isFront = side === "front";
  const { p8, p11 } = block, centre = isFront ? block.p16 : block.p6;
  const tip = isFront ? block.p18 : block.p15, middle = isFront ? block.p17 : block.p13;
  const neck: OutlineSegment = {
    kind: "cubic", c1: { x: p11.x * NECK_CURVE[0], y: centre.y }, c2: { x: p11.x * NECK_CURVE[1], y: centre.y * NECK_CURVE[2] }, to: p11, edge: "neck",
  };
  // Armscye 15, 13, 8 (front 18, 17, 8): square to the shoulder at the top, straight down past the middle, level into the underarm.
  const armhole = smoothSegments([{ ...tip, along: { x: p11.y - tip.y, y: tip.x - p11.x } }, { ...middle, along: { x: 0, y: 1 } }, { ...p8, along: { x: 1, y: 0 } }], "armhole");
  const curve = flattenOutline(tip, armhole).points;
  const pitch = pointAtLength([...curve].reverse(), notchAt);
  const waist: Point = { x: p8.x, y: block.waistY }, hem: Point = { x: p8.x, y: block.length }, foot: Point = { x: 0, y: block.length };
  const hasWaist = block.waistY > p8.y + 1 && block.waistY < block.length - 1;
  return {
    id: side,
    cut: "fold",
    start: centre,
    outline: [
      neck,
      { kind: "line", to: tip, edge: "shoulder" },
      ...armhole,
      { kind: "line", to: hem, edge: "side" },
      { kind: "line", to: foot, edge: "hem", isHem: !hasRib },
      { kind: "line", to: centre, onFold: true },
    ],
    notches: [
      { at: pitch.point, angle: pitch.angle + Math.PI, count: isFront ? 1 : 2 },
      ...(hasWaist ? [{ at: waist, angle: Math.PI / 2, count: 1 as const }] : []),
    ],
    grainline: { from: { x: p8.x * 0.7, y: p8.y + 4 }, to: { x: p8.x * 0.7, y: block.length - 4 } },
    labelAt: { x: p8.x * 0.35, y: p8.y + (block.length - p8.y) * 0.4 },
    dimensions: [
      { from: { x: 0, y: p8.y }, to: p8, kind: "quarterChest", value: p8.x, offset: 0 },
      { from: { x: 0, y: 0 }, to: foot, kind: "length", value: block.length, offset: -3 },
      { from: p11, to: tip, kind: "shoulder", value: Math.hypot(tip.x - p11.x, tip.y - p11.y), offset: 1.6 },
    ],
  };
}
