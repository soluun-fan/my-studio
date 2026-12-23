import type { OutlineSegment } from "@/types/pattern";
import type { VestHalf, VestShape } from "@/types/vest";
import { draftJacketBody } from "./draftJacketBody";

/** How far along the half hem (from the side) its handles reach: level at the centre, rounding up into the side seam. */
const HEM_HANDLES = [0.3, 0.55];

/**
 * Half the хантааз's back or front (the wearer's left), clockwise from the centre neck: the jacket block's neck, shoulder and
 * armscye (`draftJacketBody`), the side seam in two parts (`sideHigh` above the flap's end, `sideLow` below), the hem rounded up
 * into the side seam, and the centre line (`centre`; the back's is its fold). Every edge is tagged, so seams can be measured.
 */
export function vestHalf(shape: VestShape, side: "back" | "front"): VestHalf {
  const { block, sideOpenY, hemRise } = shape;
  const body = draftJacketBody(block, side, 0);
  const upper = body.outline.slice(0, body.outline.findIndex(({ edge }) => edge === "side"));
  const sideX = block.p8.x, hemSide = block.length - hemRise;
  const lower: OutlineSegment[] = [
    { kind: "line", to: { x: sideX, y: sideOpenY }, edge: "sideHigh" },
    { kind: "line", to: { x: sideX, y: hemSide }, edge: "sideLow" },
    // Square off the side seam, so front and back hems run on as one line; level at the centre.
    {
      kind: "cubic", c1: { x: sideX * (1 - HEM_HANDLES[0]), y: hemSide }, c2: { x: sideX * (1 - HEM_HANDLES[1]), y: block.length },
      to: { x: 0, y: block.length }, edge: "hem", isHem: true,
    },
    { kind: "line", to: body.start, edge: "centre" },
  ];
  return { start: body.start, outline: [...upper, ...lower] };
}
