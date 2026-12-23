import type { PieceDraft } from "@/types/pattern";
import type { VestShape } from "@/types/vest";
import { vestHalf } from "./vestHalf";

/**
 * The хантааз's back (D-98): half of it, cut once on the fold at centre back. Its side seams are notched where the outer front's
 * flap ends on the wearer's right, so both sides are sewn alike from the notch.
 */
export function draftVestBack(shape: VestShape): PieceDraft {
  const { block, sideOpenY } = shape;
  const half = vestHalf(shape, "back");
  const outline = half.outline.map((segment) => (segment.edge === "centre" ? { kind: "line" as const, to: segment.to, onFold: true } : segment));
  const { p8, p11, p15 } = block;
  return {
    id: "back",
    cut: "fold",
    start: half.start,
    outline,
    notches: [{ at: { x: p8.x, y: sideOpenY }, angle: Math.PI / 2, count: 1 }],
    grainline: { from: { x: p8.x * 0.55, y: p8.y - 4 }, to: { x: p8.x * 0.55, y: block.length - 6 } },
    labelAt: { x: p8.x * 0.45, y: p8.y + (block.length - p8.y) * 0.35 },
    dimensions: [
      { from: { x: 0, y: p8.y }, to: p8, kind: "quarterChest", value: p8.x, offset: 0 },
      { from: { x: 0, y: 0 }, to: { x: 0, y: block.length }, kind: "length", value: block.length, offset: -3 },
      { from: p11, to: p15, kind: "shoulder", value: Math.hypot(p15.x - p11.x, p15.y - p11.y), offset: 1.6 },
    ],
  };
}
