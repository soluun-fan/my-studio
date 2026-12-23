import type { PieceDraft } from "@/types/pattern";
import type { VestShape } from "@/types/vest";
import { mirroredOutline } from "./mirroredOutline";
import { vestButtonMarks } from "./vestButtonMarks";
import { vestHalf } from "./vestHalf";
import { withEdgeSuffix } from "./withEdgeSuffix";

/**
 * The хантааз's inner front (дотор энгэр, D-98), cut once: the wearer's right half front (x < 0), its centre front a plain edge
 * that lies under the outer front's flap. The knot button's place is marked where the flap's corner meets it.
 */
export function draftVestInnerFront(shape: VestShape): PieceDraft {
  const { block, sideOpenY } = shape;
  const half = vestHalf(shape, "front");
  // Mirrored and walked the other way round, so it stays clockwise: centre front down, hem, side up, armhole, shoulder, neck.
  const right = mirroredOutline(half.start, half.outline, half.start);
  const { p8, p11, p18 } = block;
  return {
    id: "vestInnerFront",
    cut: "single",
    start: right.start,
    outline: withEdgeSuffix(right.outline, "Right", ["neck", "shoulder", "armhole", "sideHigh", "sideLow"]),
    notches: [{ at: { x: -p8.x, y: sideOpenY }, angle: Math.PI / 2, count: 1 }],
    guides: vestButtonMarks(shape.buttons.slice(0, 1)),
    grainline: { from: { x: -p8.x * 0.5, y: p8.y - 4 }, to: { x: -p8.x * 0.5, y: block.length - 6 } },
    labelAt: { x: -p8.x * 0.5, y: p8.y + (block.length - p8.y) * 0.4 },
    dimensions: [
      { from: { x: 0, y: p8.y }, to: { x: -p8.x, y: p8.y }, kind: "quarterChest", value: p8.x, offset: 0 },
      { from: { x: -p11.x, y: 0 }, to: { x: -p18.x, y: p18.y }, kind: "shoulder", value: Math.hypot(p18.x - p11.x, p18.y - p11.y), offset: 1.6 },
    ],
  };
}
