import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import type { VestShape } from "@/types/vest";
import { vestButtonMarks } from "./vestButtonMarks";
import { vestHalf } from "./vestHalf";
import { withEdgeSuffix } from "./withEdgeSuffix";

const mirror = ({ x, y }: Point): Point => ({ x: -x, y });
const towards = (from: Point, to: Point, cm: number): Point => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + ((to.x - from.x) * cm) / length, y: from.y + ((to.y - from.y) * cm) / length };
};
/** The flap's hollow: its handles' reach along each end, as shares of the span it crosses. */
const HOLLOW = 0.55;
/** How far (cm) along the top edge from the corner the knot button holds the flap to the inner front (`engerButton`). */
const BUTTON_HOLD_CM = 2.5;

/**
 * The хантааз's outer front (гадна энгэр, D-75), cut once, whole and not mirrored: the wearer's left half, and on the right the
 * энгэр flap. Its edge runs from the centre front neck across to the corner on the right chest (`engerTop`), then hollows down
 * to the right side seam (`engerCurve`), which it is sewn into from there to the hem (`sideLowRight`). Its first 2.5 cm from the
 * corner (`engerButton`) is where the knot button holds it to the inner front. x < 0 is the wearer's
 * right, as the 3D garment lays it.
 */
export function draftVestOuterFront(shape: VestShape): PieceDraft {
  const { block, sideOpenY, corner } = shape;
  const half = vestHalf(shape, "front");
  const hemAt = half.outline.findIndex(({ edge }) => edge === "hem");
  const hem = half.outline[hemAt];
  if (hem.kind !== "cubic") throw new Error("The vest's hem is a curve");
  const sideHem = half.outline[hemAt - 1].to, sideOpen: Point = { x: -block.p8.x, y: sideOpenY };
  const across = corner.x - sideOpen.x, rise = corner.y - sideOpen.y;
  const flap: OutlineSegment[] = [
    // The hem walked on across the right half: the left half's mirrored and run the other way.
    { kind: "cubic", c1: mirror(hem.c2), c2: mirror(hem.c1), to: mirror(sideHem), edge: "hem", isHem: true },
    { kind: "line", to: sideOpen, edge: "sideLowRight" },
    // In from the side, then up to the corner: the hollow lies inside the straight line between them.
    { kind: "cubic", c1: { x: sideOpen.x + HOLLOW * across, y: sideOpen.y }, c2: { x: corner.x, y: corner.y - HOLLOW * rise }, to: corner, edge: "engerCurve" },
    // The knot button's hold, then on to the centre front neck.
    { kind: "line", to: towards(corner, half.start, BUTTON_HOLD_CM), edge: "engerButton" },
    { kind: "line", to: half.start, edge: "engerTop" },
  ];
  const left = withEdgeSuffix(half.outline.slice(0, hemAt + 1), "Left", ["neck", "shoulder", "armhole", "sideHigh", "sideLow"]);
  const { p8, p11, p18 } = block;
  return {
    id: "vestOuterFront",
    cut: "single",
    start: half.start,
    outline: [...left, ...flap],
    notches: [
      { at: { x: p8.x, y: sideOpenY }, angle: Math.PI / 2, count: 1 },
      { at: sideOpen, angle: Math.PI / 2, count: 1 },
    ],
    guides: vestButtonMarks(shape.buttons),
    grainline: { from: { x: p8.x * 0.5, y: p8.y - 4 }, to: { x: p8.x * 0.5, y: block.length - 6 } },
    labelAt: { x: p8.x * 0.1, y: p8.y + (block.length - p8.y) * 0.4 },
    dimensions: [
      { from: { x: 0, y: p8.y }, to: p8, kind: "quarterChest", value: p8.x, offset: 0 },
      { from: { x: 0, y: 0 }, to: { x: 0, y: block.length }, kind: "length", value: block.length, offset: 0 },
      { from: p11, to: p18, kind: "shoulder", value: Math.hypot(p18.x - p11.x, p18.y - p11.y), offset: 1.6 },
    ],
  };
}
